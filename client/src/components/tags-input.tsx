import * as React from 'react';
import { Box, Chip, TextField } from '@mui/material';

type TagsInputProps = {
  value: string[];
  onChange: (tags: string[]) => void;
  maxTags?: number; // default 10
  placeholder?: string;
};

export default function TagsInput({ value, onChange, maxTags = 10, placeholder = 'Type and press Enter…' }: TagsInputProps) {
  const [input, setInput] = React.useState('');

  const normalize = (s: string) => s.trim().replace(/\s+/g, ' ');

  const addMany = (raw: string) => {
    if (!raw) return;
    const parts = raw
      .split(/[,\n]/) // coma o salto de línea
      .map(normalize)
      .filter(Boolean);
    if (!parts.length) return;

    const existing = new Set(value.map((v) => v.toLowerCase()));
    const next: string[] = [];
    for (const p of parts) {
      if (next.length + value.length >= maxTags) break;
      if (!existing.has(p.toLowerCase())) {
        existing.add(p.toLowerCase());
        next.push(p);
      }
    }
    if (next.length) onChange([...value, ...next]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && input.trim()) {
      e.preventDefault();
      addMany(input);
      setInput('');
    } else if (e.key === 'Backspace' && !input && value.length) {
      // backspace borra el último chip
      onChange(value.slice(0, -1));
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    if (text.includes(',') || text.includes('\n')) {
      e.preventDefault();
      addMany(text);
      setInput('');
    }
  };

  const handleDelete = (t: string) => {
    onChange(value.filter((v) => v !== t));
  };

  const atLimit = value.length >= maxTags;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 0.5,
        p: 1,
        border: '1px solid',
        borderColor: 'silver',
        borderRadius: 1,
        height: 1,
        '&:hover': {
          borderColor: 'black',
        },
      }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {value.map((tag) => (
        <Chip key={tag} label={tag} color="primary" onDelete={() => handleDelete(tag)} onMouseDown={(e) => e.stopPropagation()} />
      ))}

      <TextField
        variant="standard"
        placeholder={atLimit ? `Max ${maxTags} tags` : placeholder}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        disabled={atLimit}
        InputProps={{ disableUnderline: true }}
        sx={{ minWidth: 120, flex: 1 }}
        autoComplete="off"
      />
    </Box>
  );
}
