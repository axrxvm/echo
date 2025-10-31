# Echo 🎵

A modern, interactive audio visualizer with stunning real-time visual effects.

**[🎵 Live Demo](https://axrxvm.github.io/echo)** | Try it now!

![Echo Audio Visualizer](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## ✨ Features

- **Multiple Visualization Modes**: Choose from various stunning visualizations including:
  - Spectrum analyzer
  - Wave forms
  - 3D effects
  - Aurora effects
  - Circular patterns
  - Bar visualizations
  - Dot matrix
  - Glass line effects
  - Shockwave animations

- **Audio Effects**: Built-in audio effects engine for enhanced listening experience

- **Theme Support**: Multiple color themes to customize your visual experience

- **Real-time Performance**: Optimized rendering for smooth 60fps animations

- **User-friendly Interface**: Intuitive controls and responsive design

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, or Edge)
- Local web server (for development)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/echo.git
cd echo
```

2. Serve the project using a local web server:

**Option 1: Using Python**
```bash
python -m http.server 8000
```

**Option 2: Using Node.js (http-server)**
```bash
npx http-server
```

**Option 3: Using VS Code Live Server extension**
- Install the Live Server extension
- Right-click on `index.html` and select "Open with Live Server"

3. Open your browser and navigate to:
```
http://localhost:8000
```

## 🎮 Usage

1. **Load Audio**: Click the controls menu and select an audio file from your device
2. **Choose Visualization**: Select from the available visualization modes
3. **Apply Effects**: Experiment with different audio effects
4. **Customize Theme**: Pick your favorite color theme
5. **Enjoy**: Sit back and enjoy the visual experience!

## 🏗️ Project Structure

```
echo/
├── index.html              # Main HTML file
├── src/
│   ├── assets/            # Audio files, album art, and icons
│   │   ├── album-art/
│   │   ├── audio/
│   │   └── icons/
│   ├── css/               # Stylesheets
│   │   ├── style.css
│   │   ├── layout.css
│   │   ├── navbar.css
│   │   ├── control-panel.css
│   │   ├── components.css
│   │   ├── themes.css
│   │   └── visualizer.css
│   ├── engine/            # Visualization engines
│   │   ├── core.js
│   │   ├── effects.js
│   │   ├── visual-3d.js
│   │   ├── visual-aurora.js
│   │   ├── visual-bars.js
│   │   ├── visual-circle.js
│   │   ├── visual-dot-matrix.js
│   │   ├── visual-glass-line.js
│   │   ├── visual-shockwave.js
│   │   ├── visual-spectrum.js
│   │   └── visual-wave.js
│   └── js/                # Core JavaScript modules
│       ├── main.js
│       ├── audio.js
│       ├── visualizer.js
│       ├── ui.js
│       ├── utils.js
│       └── integrations.js
```

## 🛠️ Technologies Used

- **HTML5 Canvas**: For rendering visualizations
- **Web Audio API**: For audio analysis and processing
- **JavaScript (ES6+)**: Modern JavaScript with modules
- **CSS3**: Styling and animations

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by various audio visualizers and music players
- Built with modern web technologies
- Special thanks to the open-source community

## 📧 Contact

Project Link: [https://github.com/axrxvm/echo](https://github.com/axrxvm/echo)

Live Demo: [https://axrxvm.github.io/echo](https://axrxvm.github.io/echo)

---

Made with ❤️ by Aarav Mehta
