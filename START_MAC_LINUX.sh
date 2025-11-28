#!/bin/bash

echo "======================================"
echo " Gram Panchayat - Quick Start"
echo "======================================"
echo ""

echo "Starting Backend Server..."
cd backend
node server.js &
BACKEND_PID=$!

sleep 3

echo ""
echo "Starting Frontend..."
cd ../frontend
yarn start &
FRONTEND_PID=$!

echo ""
echo "======================================"
echo " Servers Started!"
echo "======================================"
echo " Backend:  http://localhost:8001"
echo " Frontend: http://localhost:3000"
echo "======================================"
echo ""
echo "Press Ctrl+C to stop all servers"

# Wait for Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
