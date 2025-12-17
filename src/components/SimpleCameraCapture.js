import React, { useRef } from 'react';

const SimpleCameraCapture = ({ onUploaded }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Start camera
  const startCamera = async () => {
    streamRef.current = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = streamRef.current;
    await videoRef.current.play();
  };

  // Capture and upload using FormData and FileReader
  const captureAndUpload = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    canvas.toBlob(async (blob) => {
      const reader = new FileReader();
      reader.onload = async function() {
        const base64 = reader.result.split(',')[1];
        const form = new FormData();
  form.append('action', 'uploadQuotationPDF');
  form.append('filename', 'photo_' + Date.now() + '.jpg');
  form.append('fileBase64', base64);
        try {
          const response = await fetch('https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec', {
            method: 'POST',
            mode: 'cors',
            headers: {
              'Accept': 'application/json',
            },
            body: form
          });
          const result = await response.json();
          if (onUploaded) onUploaded(result.pdfUrl);
        } catch (err) {
          console.error('Upload failed', err);
        }
        streamRef.current.getTracks().forEach(track => track.stop());
      };
      reader.readAsDataURL(blob);
    }, 'image/jpeg');
  };

  return (
    <div>
      <video ref={videoRef} autoPlay style={{ width: '100%', maxWidth: 400 }} />
      <button onClick={startCamera}>Start Camera</button>
      <button onClick={captureAndUpload}>Capture & Upload</button>
    </div>
  );
};

export default SimpleCameraCapture;
