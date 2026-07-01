// ============================================================
// FileIO — Salvar e carregar programas .il
// ============================================================

export const FileIOService = {
  save(programText: string, filename = 'programa.il'): void {
    const blob = new Blob([programText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  load(): Promise<string> {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.il,.txt';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) { reject(new Error('Nenhum arquivo selecionado')); return; }
        const reader = new FileReader();
        reader.onload = (ev) => resolve((ev.target?.result as string) ?? '');
        reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
        reader.readAsText(file);
      };
      input.click();
    });
  },
};
