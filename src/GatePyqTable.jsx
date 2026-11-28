import React from 'react';
import DriveFileRow from './DriveFileRow';

const editions = {
  2026: { institute: 'IIT Guwahati', pages: { CS1: 46, CS2: 42 } },
  2025: { institute: 'IIT Roorkee', pages: { CS1: 64, CS2: 48 } },
  2024: { institute: 'IISc Bangalore', pages: { CS1: 36, CS2: 40 }, finalKey: true },
  2023: { institute: 'IIT Kanpur', pages: { CS1: 69 }, singlePaper: true },
  2022: { institute: 'IIT Kharagpur', pages: { CS1: 43 }, singlePaper: true },
  2021: { institute: 'IIT Bombay', pages: { CS1: 91 }, combinedPaper: true }
};

// Drive uses CS1 in the filenames for the single papers and the 2021 combined PDF.
const fileNamePattern = /^(CS\d*)[-_ ]+(20\d{2})[-_ ]+(QP|ANS)\.pdf$/i;

export function groupGatePyqFiles(items) {
  const rows = new Map();
  const fileIds = new Set();

  for (const file of items) {
    if (file.type !== 'file') continue;
    const match = file.name.match(fileNamePattern);
    if (!match) continue;

    const [, sourceSet, year, kind] = match;
    const set = sourceSet.toUpperCase();
    const id = `${year}-${set}`;
    const edition = editions[year];
    const combined = edition?.combinedPaper && set === 'CS1';
    const single = edition?.singlePaper && set === 'CS1';
    const row = rows.get(id) ?? {
      id, year, set,
      institute: edition?.institute,
      setLabel: combined ? 'CS1 and CS2 in 1 file' : single ? 'CS (single paper)' : set,
      linkPrefix: combined ? 'CS1 + CS2' : single ? 'CS' : set,
      pages: edition?.pages[set],
      finalKey: edition?.finalKey
    };
    const column = kind.toUpperCase() === 'QP' ? 'paper' : 'answerKey';
    if (row[column]) continue;

    row[column] = file;
    rows.set(id, row);
    fileIds.add(file.id);
  }

  return {
    rows: Array.from(rows.values()).sort((a, b) => b.year - a.year || a.set.localeCompare(b.set, undefined, { numeric: true })),
    fileIds
  };
}

export function filterGatePyqRows(rows, search) {
  const query = search.trim().toLowerCase();
  if (!query) return rows;
  const terms = query.split(/\s+/);
  return rows.filter(row => {
    const searchable = [
      row.year, row.institute, row.set, row.setLabel, row.paper?.name, row.answerKey?.name,
      row.paper && 'paper pdf', row.answerKey && (row.finalKey ? 'final answer key' : 'answer key')
    ].join(' ').toLowerCase();
    return terms.every(term => searchable.includes(term));
  });
}

function ResourceCell({ heading, file, label, pages, onPreview }) {
  return <td role="cell" className="gate-pyq-resource">
    <span className="gate-pyq-resource-heading" aria-hidden="true">{heading}</span>
    {file ? <div className="files-list"><DriveFileRow file={file} label={label} pages={pages} onPreview={onPreview}/></div>
      : <span className="gate-pyq-unavailable">Unavailable</span>}
  </td>;
}

export default function GatePyqTable({ rows, onPreview }) {
  return <table className="gate-pyq-table" role="table" aria-label="GATE previous year question papers">
    <thead role="rowgroup">
      <tr role="row">
        <th scope="col" role="columnheader">Year (organising IIT)</th>
        <th scope="col" role="columnheader">Set</th>
        <th scope="col" role="columnheader">Question paper</th>
        <th scope="col" role="columnheader">Answer key</th>
      </tr>
    </thead>
    <tbody role="rowgroup">{rows.map(row => <tr role="row" key={row.id}>
      <th scope="row" role="rowheader">{row.year}{row.institute && ` (${row.institute})`}</th>
      <td role="cell">{row.setLabel}</td>
      <ResourceCell heading="Question paper" file={row.paper} label={`${row.linkPrefix} paper PDF`}
        pages={row.pages} onPreview={onPreview}/>
      <ResourceCell heading="Answer key" file={row.answerKey}
        label={`${row.linkPrefix} ${row.finalKey ? 'final answer key' : 'answer key'}`} onPreview={onPreview}/>
    </tr>)}</tbody>
  </table>;
}
