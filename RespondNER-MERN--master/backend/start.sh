set -e

echo "--- STARTUP SCRIPT INITIATED ---"

# Define the full path to the Python executable inside the virtual environment
VENV_PYTHON="/opt/render/project/src/.venv/bin/python"

# --- 1. Install/update Python dependencies using the venv's pip ---
echo "--- Installing Python dependencies into the virtual environment ---"
/opt/render/project/src/.venv/bin/pip install -r model_api/requirements.txt

# --- 2. Start the Python Flask API in the background ---
echo "--- Starting Python Model API on port 5001 ---"
# We run the serve.py script directly using the venv's Python.
# This is the most direct way and guarantees the correct environment.
$VENV_PYTHON model_api/serve.py &
sleep 5 

# --- 3. Check if the Python API is running ---
echo "--- Checking status of Python API process ---"
# We now check for the 'serve.py' process
if pgrep -f "python.*serve.py" > /dev/null; then
    echo "--- Python API (Flask) is RUNNING. ---"
else
    echo "--- !!! CRITICAL ERROR: Python API (Flask) FAILED TO START. Check logs above. !!! ---"
    exit 1
fi

# --- 4. Start the Node.js Express API in the foreground ---
echo "--- Starting Node.js Main API on port $PORT ---"
npm start