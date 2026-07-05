import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog.js';
import { Button } from '../ui/button.js';
import { Input } from '../ui/input.js';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  dangerText?: string;
  onConfirm: () => void;
  confirmLabel?: string;
}

export function ConfirmDialog({ open, onOpenChange, title, description, dangerText, onConfirm, confirmLabel = 'Confirm' }: ConfirmDialogProps) {
  const [input, setInput] = useState('');
  
  const isDangerous = !!dangerText;
  const canConfirm = !isDangerous || input === dangerText;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        
        {isDangerous && (
          <div className="my-4">
            <p className="text-sm font-medium mb-2">Type <span className="font-mono font-bold">{dangerText}</span> to confirm.</p>
            <Input value={input} onChange={e => setInput(e.target.value)} />
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant={isDangerous ? "destructive" : "default"} disabled={!canConfirm} onClick={() => { onConfirm(); onOpenChange(false); }}>{confirmLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
