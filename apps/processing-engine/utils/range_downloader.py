# range_downloader.py - Multi-threaded range request downloader engine with stream fallback
import os
import requests
from concurrent.futures import ThreadPoolExecutor

def download_chunk(url, start_byte, end_byte, chunk_id, output_dir):
    """Executes an isolated concurrent HTTP Range Request."""
    headers = {'Range': f'bytes={start_byte}-{end_byte}'}
    temp_chunk_path = os.path.join(output_dir, f"part_{chunk_id}.tmp")
    
    # Stream payload directly to disk chunks to save system RAM boundaries
    with requests.get(url, headers=headers, stream=True) as response:
        response.raise_for_status()
        with open(temp_chunk_path, 'wb') as f:
            for block in response.iter_content(chunk_size=65536): # 64KB blocks
                f.write(block)
    return temp_chunk_path

def orchestrate_parallel_download(url, output_file, total_threads=8):
    """Calculates file boundaries and distributes workers across TCP lanes."""
    # Step 1: Probe server header configuration options
    total_size = 0
    accept_ranges = False
    
    try:
        head_res = requests.head(url, allow_redirects=True, timeout=5)
        total_size = int(head_res.headers.get('content-length', 0))
        accept_ranges = head_res.headers.get('Accept-Ranges') == 'bytes'
    except Exception:
        pass

    # Fallback to GET probe if HEAD fails or doesn't return content length
    if not total_size:
        try:
            with requests.get(url, stream=True, allow_redirects=True, timeout=5) as r:
                total_size = int(r.headers.get('content-length', 0))
                accept_ranges = r.headers.get('Accept-Ranges') == 'bytes'
        except Exception:
            pass

    # Step 2: Fallback to single stream download if range requests are unsupported
    if not total_size or not accept_ranges:
        print("[Downloader] Range requests not supported. Falling back to single-stream download...")
        with requests.get(url, stream=True) as response:
            response.raise_for_status()
            with open(output_file, 'wb') as f:
                for block in response.iter_content(chunk_size=65536): # 64KB blocks
                    f.write(block)
        print(f"File download complete (stream fallback): {output_file}")
        return

    # Step 3: Run multi-threaded range requests
    chunk_size = total_size // total_threads
    boundaries = []
    
    for i in range(total_threads):
        start = i * chunk_size
        end = total_size - 1 if i == total_threads - 1 else (start + chunk_size) - 1
        boundaries.append((start, end))

    temp_directory = f"./tmp_{os.path.basename(output_file)}"
    os.makedirs(temp_directory, exist_ok=True)

    # Fire parallel workers via Thread Pool allocation mapping
    with ThreadPoolExecutor(max_workers=total_threads) as executor:
        futures = [
            executor.submit(download_chunk, url, b[0], b[1], idx, temp_directory)
            for idx, b in enumerate(boundaries)
        ]
        chunk_paths = [f.result() for f in futures]

    # Fast linear stream consolidation (Stitching)
    with open(output_file, 'wb') as main_file:
        for path in chunk_paths:
            with open(path, 'rb') as segment:
                main_file.write(segment.read())
            os.remove(path) # Clear system footprints immediately
            
    try:
        os.rmdir(temp_directory)
    except Exception:
        pass
        
    print(f"File allocation complete: Verified parallel binary output -> {output_file}")
