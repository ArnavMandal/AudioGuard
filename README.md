# Audio Guard: Audio CNN for Enviormental Sounds Classification & Visualization

This project is a full-stack application for classifying enviormental sounds such as birds chirping, thunderstorms, sea waves, and more using a Convolutional Neural Network (CNN) trained from scratch using Pytorch on the ESC50 Dataset acheiving 85.25% accuracy, and visualizing the results. It consists of a Python backend with FastAPI and Modal for audio processing and model training and deployment, and a modern Next.js frontend for interactive visualizations.

## Demo

[![Watch the demo](https://img.icons8.com/ios-filled/100/000000/video.png)](https://drive.google.com/file/d/1eEJ8ZHFySXuzliM497kH6MjxwhCRtLd-/view?usp=sharing)

<sup>Click the image above to watch the demo video (.mov) on Google Drive.</sup>


## Features

- **Audio Classification**: Classifies enviormental sounds from audio files using a custom CNN.
- **Model Training**: Train your own CNN model on audio data.
- **TensorBoard Integration**: Visualize training metrics and logs.
- **Interactive Visualizations**: Explore feature maps, waveforms, and color scales in the browser.
- **Modular Frontend**: Built with Next.js and TypeScript for scalability and maintainability.

## Project Structure

```
.
├── main.py                # Entry point for running predictions
├── model.py               # CNN model definition
├── train.py               # Model training script
├── requirements.txt       # Python dependencies
├── chirpingbirds.wav      # Example audio file
├── tensorboard_logs/      # TensorBoard log files
├── audio-cnn-visualisation/  # Next.js frontend app
│   ├── src/
│   │   ├── app/           # Main app pages
│   │   ├── components/    # React components for visualization
│   │   ├── lib/           # Utility functions
│   │   └── styles/        # Global styles
│   ├── public/            # Static assets
│   └── ...                # Config and setup files
└── ...
```

## Getting Started

### Backend (Python)

1. **Set up a virtual environment Python 3.12:**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```
2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
3. **modal cloud setup:**
   ```bash
   modal setup
   modal run train.py
   ```
   Training logs will be saved in `tensorboard_logs/`.

4. **Run on Modal and setup Backend endpoint for inference:**
   ```bash
   modal run main.py
   modal deploy main.py
   ```

5. **View TensorBoard:**
   ```bash
   tensorboard --logdir tensorboard_logs/
   ```

### Frontend (Next.js)

1. **Navigate to the frontend directory:**
   ```bash
   cd audio-cnn-visualisation
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Run the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at [http://localhost:3000](http://localhost:3000).

## Requirements
- Python 3.8+
- Node.js 18+
- npm 9+


## Acknowledgements
- [Pytorch](https://pytorch.org/)
- [Next.js](https://nextjs.org/)
- [Librosa](https://librosa.org/)
- [ESC-50](https://github.com/karolpiczak/ESC-50)

---