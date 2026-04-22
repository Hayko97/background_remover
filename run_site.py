#!/usr/bin/env python3
"""
run_site.py — Build the React frontend and serve everything via Django.

Usage:
    python run_site.py            # install deps + build + serve
    python run_site.py --no-build # skip npm install/build (use existing build)
"""

import socket
import subprocess
import sys
import os
import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BACKEND_DIR = ROOT / 'backend'
FRONTEND_DIR = ROOT / 'frontend'
REQUIREMENTS = BACKEND_DIR / 'requirements.txt'


def run(cmd, cwd=None, check=True):
    print(f'\n▶  {" ".join(cmd)}')
    result = subprocess.run(cmd, cwd=cwd or ROOT, check=check)
    return result


def install_python_deps():
    print('\n── Installing Python dependencies ──────────────────────────')
    run([sys.executable, '-m', 'pip', 'install', '-r', str(REQUIREMENTS)])


def install_node_deps():
    print('\n── Installing Node dependencies ────────────────────────────')
    run(['npm', 'install'], cwd=FRONTEND_DIR)


def build_frontend():
    print('\n── Building React app ──────────────────────────────────────')
    env = {**os.environ, 'CI': 'false'}   # prevent warnings-as-errors
    subprocess.run(['npm', 'run', 'build'], cwd=FRONTEND_DIR, env=env, check=True)
    print('✔  React build complete → frontend/build/')


def check_build_exists():
    build_index = FRONTEND_DIR / 'build' / 'index.html'
    if not build_index.exists():
        print('✘  No React build found. Run without --no-build first.')
        sys.exit(1)


def find_free_port(start_port):
    """Return start_port if free, otherwise the next available port."""
    port = start_port
    while True:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(('localhost', port)) != 0:
                return port
        print(f'   Port {port} is busy, trying {port + 1}…')
        port += 1


def start_django(port=8000):
    port = find_free_port(port)
    print(f'\n── Starting Django server on http://localhost:{port} ────────')
    print('   Press Ctrl+C to stop.\n')
    try:
        run(
            [sys.executable, 'manage.py', 'runserver', f'0.0.0.0:{port}'],
            cwd=BACKEND_DIR,
            check=True,
        )
    except KeyboardInterrupt:
        print('\n\nServer stopped.')


def main():
    parser = argparse.ArgumentParser(description='Build & run the background-remover site.')
    parser.add_argument('--no-build', action='store_true',
                        help='Skip npm install + build step and use existing frontend/build/')
    parser.add_argument('--port', type=int, default=8000,
                        help='Port for the Django server (default: 8000)')
    args = parser.parse_args()

    print('╔══════════════════════════════════════════╗')
    print('║   Background Remover — run_site.py       ║')
    print('╚══════════════════════════════════════════╝')

    install_python_deps()

    if args.no_build:
        check_build_exists()
        print('\n── Skipping React build (--no-build) ───────────────────────')
    else:
        install_node_deps()
        build_frontend()

    start_django(port=args.port)


if __name__ == '__main__':
    main()
