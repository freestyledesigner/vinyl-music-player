import { useState, useCallback, useRef } from 'react';
import { usePlaylist } from '../../context/PlaylistContext';
import { extractArtwork } from '../../utils/id3Parser';
import './Playlist.css';

export function FileUploader() {
  const { dispatch } = usePlaylist();
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const processFiles = useCallback(async (files) => {
    const audioFiles = Array.from(files).filter((file) =>
      file.type.startsWith('audio/')
    );

    const tracks = await Promise.all(
      audioFiles.map(async (file) => {
        const audio = new Audio();
        const url = URL.createObjectURL(file);

        // Extract artwork from ID3 tags
        let artwork = null;
        if (file.type === 'audio/mpeg' || file.name.toLowerCase().endsWith('.mp3')) {
          artwork = await extractArtwork(file);
        }

        return new Promise((resolve) => {
          audio.addEventListener('loadedmetadata', () => {
            resolve({
              id: crypto.randomUUID(),
              name: file.name.replace(/\.[^/.]+$/, ''),
              file,
              duration: audio.duration,
              artwork, // Include artwork in track data
            });
            URL.revokeObjectURL(url);
          });
          audio.addEventListener('error', () => {
            URL.revokeObjectURL(url);
            resolve(null);
          });
          audio.src = url;
        });
      })
    );

    const validTracks = tracks.filter(Boolean);
    if (validTracks.length > 0) {
      dispatch({ type: 'ADD_TRACKS', payload: validTracks });
    }
  }, [dispatch]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleInputChange = useCallback((e) => {
    processFiles(e.target.files);
    e.target.value = '';
  }, [processFiles]);

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div
      className={`file-uploader ${isDragging ? 'dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        multiple
        onChange={handleInputChange}
        style={{ display: 'none' }}
      />
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
      </svg>
      <span>Add music files</span>
    </div>
  );
}
