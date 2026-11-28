import React from 'react';
import { ArrowDownToLine, ExternalLink, File, FileText } from 'lucide-react';

const formatBytes = bytes => {
  if (!Number.isFinite(+bytes) || +bytes <= 0) return '';
  if (+bytes < 1024 * 1024) return `${Math.round(+bytes / 1024)} KB`;
  return `${(+bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function DriveFileRow({ file, label = file.name, pages, onPreview }) {
  const isPdf = file.mimeType === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  const details = [isPdf ? 'PDF document' : 'Study resource', formatBytes(file.size)];
  if (pages) details.push(`${pages} pages`);

  return <div className="file-row">
    <span className="file-icon" aria-hidden="true">{isPdf ? <FileText size={21}/> : <File size={21}/>}</span>
    <div className="file-info">
      <strong title={file.name}>{label}</strong>
      <span>{details.filter(Boolean).join(' · ')}</span>
    </div>
    <div className="file-actions">
      {isPdf && <button type="button" onClick={() => onPreview(file)} aria-label={`Preview ${file.name}`}>Preview</button>}
      {file.url && <a href={file.url} target="_blank" rel="noreferrer" title="Open in Drive" aria-label={`Open ${file.name} in Drive`}><ExternalLink size={18}/></a>}
      {file.downloadUrl && <a href={file.downloadUrl} target="_blank" rel="noreferrer" title="Download" aria-label={`Download ${file.name}`}><ArrowDownToLine size={18}/></a>}
    </div>
  </div>;
}
