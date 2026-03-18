import React, { useState, useRef } from 'react';
import { SafeFile } from '../types';
import { openSafeFolderDB, encryptData, decryptData } from '../utils/deviceApi';

interface SafeFolderProps {
  files: SafeFile[];
  onAddFile: (file: SafeFile) => void;
  onDeleteFile: (fileId: string) => void;
}

const SafeFolder: React.FC<SafeFolderProps> = ({ files, onAddFile, onDeleteFile }) => {
  const [isLocked, setIsLocked] = useState(true);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState<SafeFile | null>(null);
  const [unlockPin, setUnlockPin] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasPin = localStorage.getItem('safefolder_pin');

  const handleSetupPin = () => {
    if (pin.length < 4) {
      setError('PIN must be at least 4 digits');
      return;
    }
    if (pin !== confirmPin) {
      setError('PINs do not match');
      return;
    }
    localStorage.setItem('safefolder_pin', pin);
    setIsLocked(false);
    setIsSettingUp(false);
    setError('');
    setPin('');
    setConfirmPin('');
  };

  const handleUnlock = () => {
    const storedPin = localStorage.getItem('safefolder_pin');
    if (unlockPin === storedPin) {
      setIsLocked(false);
      setError('');
      setUnlockPin('');
    } else {
      setError('Incorrect PIN');
    }
  };

  const handleLock = () => {
    setIsLocked(true);
    setSelectedFile(null);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = e.target?.result as string;
      const storedPin = localStorage.getItem('safefolder_pin') || 'default';
      
      // Encrypt the file data
      const encryptedData = await encryptData(data, storedPin);
      
      const newFile: SafeFile = {
        id: `file_${Date.now()}`,
        name: file.name,
        type: getFileType(file.type),
        size: file.size,
        data: encryptedData,
        encrypted: true,
        createdAt: new Date().toISOString(),
        preview: file.type.startsWith('image/') ? data : undefined,
      };
      
      onAddFile(newFile);
      
      // Store in IndexedDB as backup
      try {
        const db = await openSafeFolderDB();
        const tx = db.transaction('files', 'readwrite');
        tx.objectStore('files').add({
          ...newFile,
          data: encryptedData,
        });
      } catch (err) {
        console.log('IndexedDB not available, using localStorage only');
      }
    };
    reader.readAsDataURL(file);
  };

  const getFileType = (mimeType: string): SafeFile['type'] => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('pdf') || mimeType.includes('document')) return 'document';
    return 'other';
  };

  const getFileIcon = (type: SafeFile['type']) => {
    switch (type) {
      case 'image': return '🖼️';
      case 'video': return '🎬';
      case 'audio': return '🎵';
      case 'document': return '📄';
      default: return '📎';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleDeleteFile = async (fileId: string) => {
    onDeleteFile(fileId);
    setSelectedFile(null);
  };

  const handleDecryptPreview = async (file: SafeFile) => {
    const storedPin = localStorage.getItem('safefolder_pin') || 'default';
    try {
      const decrypted = await decryptData(file.data, storedPin);
      setSelectedFile({ ...file, preview: decrypted });
    } catch {
      setError('Unable to decrypt file');
    }
  };

  // Locked State
  if (isLocked) {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-slate-700/50">
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 bg-slate-700/50 rounded-full flex items-center justify-center mb-4">
              <span className="text-5xl">🔒</span>
            </div>
            <h2 className="text-xl font-semibold">
              {hasPin ? 'Safe Folder Locked' : 'Setup Safe Folder'}
            </h2>
            <p className="text-slate-400 text-sm mt-1 text-center">
              {hasPin
                ? 'Enter your PIN to access your secure files'
                : 'Create a PIN to protect your sensitive files'}
            </p>
          </div>

          {!hasPin && !isSettingUp ? (
            <button
              onClick={() => setIsSettingUp(true)}
              className="w-full mt-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl font-semibold text-white"
            >
              Create PIN
            </button>
          ) : (
            <div className="mt-4 space-y-3">
              {isSettingUp ? (
                <>
                  <div>
                    <label className="text-sm text-slate-400">Enter New PIN</label>
                    <input
                      type="password"
                      maxLength={6}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      className="w-full mt-1 p-3 bg-slate-700/50 rounded-xl border border-slate-600 text-white focus:border-indigo-500 focus:outline-none"
                      placeholder="Enter 4-6 digit PIN"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-400">Confirm PIN</label>
                    <input
                      type="password"
                      maxLength={6}
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      className="w-full mt-1 p-3 bg-slate-700/50 rounded-xl border border-slate-600 text-white focus:border-indigo-500 focus:outline-none"
                      placeholder="Confirm your PIN"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="text-sm text-slate-400">Enter PIN</label>
                  <input
                    type="password"
                    maxLength={6}
                    value={unlockPin}
                    onChange={(e) => setUnlockPin(e.target.value)}
                    className="w-full mt-1 p-3 bg-slate-700/50 rounded-xl border border-slate-600 text-white focus:border-indigo-500 focus:outline-none"
                    placeholder="Enter your PIN"
                  />
                </div>
              )}

              {error && (
                <p className="text-red-400 text-sm text-center">{error}</p>
              )}

              <div className="flex gap-2">
                {isSettingUp && (
                  <button
                    onClick={() => {
                      setIsSettingUp(false);
                      setError('');
                      setPin('');
                      setConfirmPin('');
                    }}
                    className="flex-1 py-3 bg-slate-700 rounded-xl font-semibold text-slate-300"
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={isSettingUp ? handleSetupPin : handleUnlock}
                  className="flex-1 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl font-semibold text-white"
                >
                  {isSettingUp ? 'Create PIN' : 'Unlock'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Unlocked State
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">🔐 Safe Folder</h2>
          <p className="text-sm text-slate-400">{files.length} files stored securely</p>
        </div>
        <button
          onClick={handleLock}
          className="px-4 py-2 bg-slate-700/50 rounded-lg text-sm font-medium hover:bg-slate-600/50 transition-colors"
        >
          Lock 🔒
        </button>
      </div>

      {/* Upload Button */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileUpload}
        className="hidden"
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl font-semibold text-white flex items-center justify-center gap-2"
      >
        <span className="text-xl">➕</span>
        Add Secure File
      </button>

      {/* Files Grid */}
      {files.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {files.map((file) => (
            <div
              key={file.id}
              onClick={() => setSelectedFile(file)}
              className={`bg-slate-800/50 rounded-xl p-3 border cursor-pointer transition-all ${
                selectedFile?.id === file.id
                  ? 'border-indigo-500/50 bg-indigo-500/10'
                  : 'border-slate-700/50 hover:border-slate-600'
              }`}
            >
              <div className="w-full h-20 bg-slate-700 rounded-lg flex items-center justify-center mb-2 overflow-hidden">
                {file.preview ? (
                  <img
                    src={file.preview}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl">{getFileIcon(file.type)}</span>
                )}
              </div>
              <p className="text-sm font-medium truncate">{file.name}</p>
              <p className="text-xs text-slate-400">{formatFileSize(file.size)}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700/50 text-center">
          <span className="text-4xl">📂</span>
          <p className="text-slate-400 mt-2">No files yet</p>
          <p className="text-slate-500 text-sm">Add files to keep them secure</p>
        </div>
      )}

      {/* File Preview Modal */}
      {selectedFile && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl max-w-md w-full max-h-[90vh] overflow-auto">
            <div className="p-4 border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-semibold truncate">{selectedFile.name}</h3>
              <button onClick={() => setSelectedFile(null)} className="p-1 hover:bg-slate-700 rounded">
                ✕
              </button>
            </div>
            <div className="p-4">
              {selectedFile.type === 'image' ? (
                <div className="bg-slate-700 rounded-xl p-2 mb-4">
                  {selectedFile.preview ? (
                    <img
                      src={selectedFile.preview}
                      alt={selectedFile.name}
                      className="w-full rounded-lg"
                    />
                  ) : (
                    <button
                      onClick={() => handleDecryptPreview(selectedFile)}
                      className="w-full py-4 text-slate-400"
                    >
                      Click to decrypt and view
                    </button>
                  )}
                </div>
              ) : (
                <div className="bg-slate-700 rounded-xl p-8 mb-4 text-center">
                  <span className="text-5xl">{getFileIcon(selectedFile.type)}</span>
                  <p className="text-slate-400 mt-2">{selectedFile.name}</p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div className="bg-slate-700/50 p-2 rounded">
                  <p className="text-slate-400 text-xs">Size</p>
                  <p className="font-medium">{formatFileSize(selectedFile.size)}</p>
                </div>
                <div className="bg-slate-700/50 p-2 rounded">
                  <p className="text-slate-400 text-xs">Type</p>
                  <p className="font-medium capitalize">{selectedFile.type}</p>
                </div>
                <div className="bg-slate-700/50 p-2 rounded">
                  <p className="text-slate-400 text-xs">Created</p>
                  <p className="font-medium text-xs">
                    {new Date(selectedFile.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="bg-slate-700/50 p-2 rounded">
                  <p className="text-slate-400 text-xs">Encrypted</p>
                  <p className="font-medium">{selectedFile.encrypted ? '🔐 Yes' : '❌ No'}</p>
                </div>
              </div>

              <button
                onClick={() => handleDeleteFile(selectedFile.id)}
                className="w-full py-3 bg-red-500/20 text-red-400 rounded-xl font-semibold hover:bg-red-500/30 transition-colors"
              >
                🗑️ Delete File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Security Info */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
        <h3 className="font-medium mb-2">🔐 Security Info</h3>
        <ul className="text-sm text-slate-400 space-y-1">
          <li>• Files are encrypted with AES-256</li>
          <li>• PIN is required to access files</li>
          <li>• Data is stored locally on your device</li>
          <li>• No data is sent to any server</li>
        </ul>
      </div>
    </div>
  );
};

export default SafeFolder;
