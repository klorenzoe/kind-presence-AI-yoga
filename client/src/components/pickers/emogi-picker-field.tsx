'use client';

import { useRef, useState, useMemo } from 'react';
import { TextField, IconButton, Popover, TextFieldProps, Tooltip, Stack } from '@mui/material';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import emojiRegex from 'emoji-regex';

type Props = Omit<TextFieldProps, 'value' | 'onChange'> & {
  value: string;
  onChange: (next: string) => void;
  maxEmojis?: number;
  popoverPlacement?: {
    vertical: 'top' | 'bottom';
    horizontal: 'left' | 'right' | 'center';
  };
};

export default function EmojiPickerField({
  value,
  onChange,
  maxEmojis = 6,
  popoverPlacement = { vertical: 'bottom', horizontal: 'right' },
  label = 'Emojis',
  placeholder,
  fullWidth = true,
  disabled,
  helperText,
  ...textFieldProps
}: Props) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const rx = useMemo(() => emojiRegex(), []);

  const countEmojis = (s: string) => (s.match(rx) ?? []).length;
  const emojiCount = countEmojis(value);
  const atLimit = emojiCount >= maxEmojis;

  const handleOpen = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
    setTimeout(() => inputRef.current?.focus(), 0);
  };
  const handleClose = () => setAnchorEl(null);

  const clearAll = () => {
    onChange('');
    inputRef.current?.focus();
  };

  const insertAtCursor = (text: string) => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? value.length;
    const end = input?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + text + value.slice(end);

    // respetar límite
    if (countEmojis(next) > maxEmojis) return;

    onChange(next);
    requestAnimationFrame(() => {
      input?.focus?.();
      const caret = start + text.length;
      input?.setSelectionRange?.(caret, caret);
    });
  };

  const onEmojiClick = (emojiData: EmojiClickData) => {
    insertAtCursor(emojiData.emoji);
  };

  return (
    <>
      <TextField
        inputRef={inputRef}
        label={label}
        value={value}
        autoComplete="off"
        onChange={(e) => {
          // si el usuario pega texto con demasiados emojis, recorta al límite
          const incoming = e.target.value;
          const all = Array.from(incoming.match(rx) ?? []).slice(0, maxEmojis);
          onChange(all.join(''));
        }}
        placeholder={placeholder ?? `You can add up to ${maxEmojis} emojis`}
        fullWidth={fullWidth}
        disabled={disabled}
        helperText={helperText ?? `${emojiCount}/${maxEmojis}`}
        InputProps={{
          endAdornment: (
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Tooltip title="Clear">
                <span>
                  <IconButton aria-label="Clear" size="small" onClick={clearAll} disabled={disabled || value.length === 0}>
                    <ClearRoundedIcon />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title={atLimit ? 'Emoji limit reached' : 'Insert emoji'}>
                <span>
                  <IconButton aria-label="Open emoji picker" size="small" onClick={handleOpen} disabled={disabled || atLimit} edge="end">
                    <EmojiEmotionsIcon />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          ),
        }}
        {...textFieldProps}
      />

      <Popover
        open={!!anchorEl}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={popoverPlacement}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ '.MuiPaper-root': { borderRadius: 2 } }}
      >
        <EmojiPicker onEmojiClick={onEmojiClick} previewConfig={{ showPreview: false }} width={320} height={380} />
      </Popover>
    </>
  );
}
