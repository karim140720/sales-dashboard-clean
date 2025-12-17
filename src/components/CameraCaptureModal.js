import React, { useRef, useState } from "react";

export default function CameraCaptureModal({ onClose, onCapture, isOpen, user, customer }) {

    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSwitching, setIsSwitching] = useState(false);
    const [isFlashing, setIsFlashing] = useState(false);
    const [isFocusing, setIsFocusing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [currentFacingMode, setCurrentFacingMode] = useState('environment');
    const [stream, setStream] = useState(null);

    React.useEffect(() => {
        async function setupCamera() {
            if (!isOpen) return;
            
            if (stream) {
                stream.getTracks().forEach((track) => track.stop());
            }
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: currentFacingMode
                    }
                });
                
                setStream(stream);
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                }

                setError(null);

            } catch (err) {
                console.error('Camera error:', err);
                setError(err.name === 'NotAllowedError' ? 
                    'Camera access was denied. Please approve camera permissions.' :
                    'Unable to access camera. Please make sure you have granted camera permissions.'
                );
            } finally {
                setIsLoading(false);
            }
        }
        if (isOpen) {
            setupCamera();
        }
        return () => {
            if (stream) {
                stream.getTracks().forEach((track) => track.stop());
            }
        };
    }, [isOpen, currentFacingMode]);

    const handleSwitchCamera = async () => {
        if (isSwitching) return;
        setIsSwitching(true);
        try {
            // Stop current stream
            if (videoRef.current?.srcObject) {
                videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            }
            
            // Get all video devices
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            
            if (videoDevices.length > 1) {
                // Switch to opposite camera
                const newFacingMode = currentFacingMode === 'environment' ? 'user' : 'environment';
                setCurrentFacingMode(newFacingMode);
            }
        } catch (err) {
            console.error('Error switching camera:', err);
            setError('Failed to switch camera. Please try again.');
        } finally {
            setIsSwitching(false);
        }
    };

    const handleCapture = async () => {
        if (!videoRef.current || isUploading) return;
        
        setIsFocusing(true);
        setTimeout(async () => {
            setIsFlashing(true);
            setIsUploading(true);
            
            try {
                const video = videoRef.current;
                const canvas = canvasRef.current || document.createElement('canvas');
                
                // Set canvas size to match video dimensions or minimum size
                const targetWidth = Math.max(1280, video.videoWidth);  // minimum 1280px width
                const targetHeight = Math.max(720, video.videoHeight);  // minimum 720px height
                
                canvas.width = targetWidth;
                canvas.height = targetHeight;
                
                const context = canvas.getContext('2d');
                context.drawImage(video, 0, 0, targetWidth, targetHeight);
                
                // Convert to blob and then to base64
                const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95));
                const base64Image = await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result.split(',')[1]);
                    reader.readAsDataURL(blob);
                });

                // Create form data for upload
                const formData = new FormData();
                formData.append('action', 'uploadVisitPhoto');
                formData.append('fileBase64', base64Image);
                const now = new Date();
                //const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19) + 3 hours  // Format: YYYY-MM-DDTHH-mm-ss
                const timestamp = new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString().replace(/[:.]/g, '-').slice(0, 19);
                const repName = (user?.username || '').split('@')[0];
                const customerName = (customer?.name || '').replace(/[^a-zA-Z0-9]/g, '_');
                formData.append('filename', `${repName}_${timestamp}_${customerName}.jpg`);

                                // Upload to Google Apps Script
                                const GAS_BASE = (typeof window !== 'undefined' && window.location.hostname === 'localhost')
                                    ? '/gas/exec'
                                    : 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec';

                                const response = await fetch(GAS_BASE, {
                                        method: 'POST',
                                        mode: 'cors',
                                        headers: {
                                          'Accept': 'application/json',
                                        },
                                        body: formData
                                });
                
                const result = await response.json();
                
                if (!result.success) {
                    throw new Error(result.message || 'Upload failed');
                }

                // Extract file ID from Google Drive URL
                const driveUrl = result.photoUrl || result.pdfUrl;
                const fileIdMatch = driveUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
                const fileId = fileIdMatch ? fileIdMatch[1] : null;

                // Pass the image URL and file ID to parent
                if (onCapture) {
                    onCapture({ 
                        url: driveUrl, 
                        fileId: fileId,
                        blob 
                    });
                }

                // Clean up
                if (stream) {
                    stream.getTracks().forEach(track => track.stop());
                }
                onClose();
            } catch (error) {
                console.error('Error capturing/uploading photo:', error);
                setError('Failed to capture/upload photo. Please try again.');
            } finally {
                setIsUploading(false);
                setIsFlashing(false);
                setIsFocusing(false);
            }
        }, 300);
    };

    // Do not render anything if not open
    if (!isOpen) return null;

    return (
        <div style={{
            ...styles.overlay,
            zIndex: 30000 // Ensure camera modal is always on top of everything
        }}>
            <div style={styles.cameraContainer}>
                {isLoading && (
                    <div style={styles.overlay}>
                        <div style={styles.loadingText}>Loading camera...</div>
                    </div>
                )}
                
                {error && (
                    <div style={styles.overlay}>
                        <div style={styles.errorContainer}>
                            <div style={styles.errorText}>{error}</div>
                            <button 
                                style={styles.retryButton}
                                onClick={() => {
                                    if (window.safeReload) window.safeReload(true)
                                    else console.warn('safeReload not available — manual refresh required')
                                }}
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                )}
                
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={styles.video}
                />

                {isFlashing && (
                    <div style={styles.flashOverlay} />
                )}

                {isFocusing && (
                    <div style={styles.focusIndicator} />
                )}

                <div style={styles.bottomStrip}>
                    <div style={styles.controls}>
                        <button 
                            style={styles.iconButton} 
                            onClick={handleSwitchCamera}
                            disabled={isUploading || isLoading || !!error}
                        >
                            <span role="img" aria-label="Switch Camera" style={{ 
                                fontSize: 24, 
                                opacity: (isUploading || isLoading || !!error) ? 0.5 : 1,
                                animation: isSwitching ? 'spin 1s linear infinite' : 'none'
                            }}>
                                🔄
                            </span>
                        </button>
                        <button 
                            style={{
                                ...styles.captureButton,
                                cursor: (isUploading || isLoading || !!error) ? 'wait' : 'pointer',
                                opacity: (isUploading || isLoading || !!error) ? 0.7 : 1,
                            }} 
                            onClick={handleCapture}
                            disabled={isUploading || isLoading || !!error}
                        />
                        <button 
                            style={styles.iconButton} 
                            onClick={onClose}
                            disabled={isUploading}
                        >
                            <span role="img" aria-label="Close" style={{ 
                                fontSize: 24, 
                                opacity: isUploading ? 0.5 : 1 
                            }}>
                                ✖️
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    overlay: {
        position: "fixed",
        zIndex: 1000,
        inset: 0,
        background: "#000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    loadingText: {
        color: "#fff",
        fontSize: "18px",
        textAlign: "center",
    },
    errorContainer: {
        textAlign: "center",
        padding: "20px",
    },
    errorText: {
        color: "#fff",
        fontSize: "16px",
        marginBottom: "20px",
    },
    retryButton: {
        background: "#007bff",
        color: "#fff",
        border: "none",
        padding: "10px 20px",
        borderRadius: "5px",
        cursor: "pointer",
    },
    flashOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "#fff",
        opacity: 0,
        animation: "flash 0.3s ease-out",
        pointerEvents: "none",
    },
    focusIndicator: {
        position: "absolute",
        top: "50%",
        left: "50%",
        width: "80px",
        height: "80px",
        border: "2px solid #fff",
        borderRadius: "50%",
        transform: "translate(-50%, -50%)",
        opacity: 0,
        animation: "focus 0.3s ease-out",
        pointerEvents: "none",
    },
    cameraContainer: {
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#000",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
    },
    video: {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        zIndex: 1,
    },
    bottomStrip: {
        position: "relative",
        zIndex: 2,
        background: "rgba(0,0,0,0.7)",
        padding: "24px 0 16px 0",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        marginTop: "auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
    },
    modeSelector: {
        display: "flex",
        justifyContent: "center",
        marginBottom: 12,
        gap: 24,
    },
    modeButton: {
        background: "none",
        border: "none",
        fontSize: 18,
        cursor: "pointer",
        transition: "color 0.2s",
    },
    controls: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
    },
    iconButton: {
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: 8,
        borderRadius: "50%",
        color: "#fff",
    },
    captureButton: {
        width: 64,
        height: 64,
        borderRadius: "50%",
        background: "#fff",
        border: "6px solid #eee",
        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        cursor: "pointer",
    },
};