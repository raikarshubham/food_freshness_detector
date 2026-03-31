import { useState, useRef } from "react";

function UploadZone({ onImageSelect }) {
  const [preview, setPreview] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [mode, setMode] = useState(null); // 'upload' or 'camera'
  const [cameraActive, setCameraActive] = useState(false);
  const inputRef = useRef();
  const videoRef = useRef();
  const canvasRef = useRef();
  const streamRef = useRef();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setPreview(URL.createObjectURL(file));
    onImageSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e) => {
    handleFile(e.target.files[0]);
  };

  const handleReset = () => {
    setPreview(null);
    setMode(null);
    setCameraActive(false);
    onImageSelect(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const startCamera = async () => {
    try {
      setMode("camera");
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch (err) {
      alert("Could not access camera. Please allow camera permissions.");
      setCameraActive(false);
      setMode(null);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
      setPreview(URL.createObjectURL(blob));
      onImageSelect(file);
      setCameraActive(false);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }, "image/jpeg");
  };

  // Show preview after capture or upload
  if (preview) {
    return (
      <div className="preview-box">
        <img src={preview} alt="Preview" className="preview-img" />
        <button className="change-btn" onClick={handleReset}>
          Change Image
        </button>
      </div>
    );
  }

  // Camera active
  if (cameraActive) {
    return (
      <div className="camera-box">
        <video ref={videoRef} className="camera-feed" autoPlay playsInline />
        <canvas ref={canvasRef} hidden />
        <div className="camera-controls">
          <button className="capture-btn" onClick={capturePhoto}>
            📸 Capture
          </button>
          <button className="cancel-btn" onClick={handleReset}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Default — upload or camera choice
  return (
    <div className="upload-wrapper">
      <div
        className={`upload-zone ${dragging ? "dragging" : ""}`}
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          hidden
        />
        <div className="upload-icon">📷</div>
        <p className="upload-title">Drop your food photo here</p>
        <p className="upload-sub">or click to browse · JPG, PNG, WEBP</p>
      </div>

      <div className="or-divider">
        <span>or</span>
      </div>

      <button className="camera-btn" onClick={startCamera}>
        🎥 Use Camera
      </button>
    </div>
  );
}

export default UploadZone;