import React from 'react';

/**
 * Exemplo de formulário estático (sem envio) – Matemática Básica.
 * Componente React TSX para uso direto no app.
 */
const AtividadeSimples2: React.FC = () => {
  const styles: Record<string, React.CSSProperties> = {
    wrap: {
      maxWidth: 860,
      margin: '0 auto',
      padding: 24,
      fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial',
      color: '#0f172a',
      background: '#f6f7fb',
    },
    card: {
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: 12,
      boxShadow: '0 10px 24px -10px rgba(15,23,42,0.10)',
      padding: 24,
    },
    title: { fontSize: 20, margin: '0 0 4px' },
    muted: { color: '#475569', fontSize: 14, marginBottom: 16 },
    fieldset: {
      border: '1px solid #e5e7eb',
      borderRadius: 10,
      padding: 16,
      margin: '16px 0',
    },
    legend: { padding: '0 8px', color: '#475569', fontSize: 13 },
    label: { display: 'block', fontSize: 14, margin: '8px 0 4px' },
    input: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #e5e7eb',
      borderRadius: 8,
      outline: 'none',
      fontSize: 14,
      background: '#fff',
    },
    grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
    grid3: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 },
    chips: { display: 'flex', gap: 8, flexWrap: 'wrap' as const },
    chip: { border: '1px dashed #e5e7eb', padding: '6px 10px', borderRadius: 999, fontSize: 13, color: '#475569' },
    actions: { display: 'flex', gap: 8, marginTop: 12 },
    btn: {
      padding: '10px 14px',
      borderRadius: 8,
      border: '1px solid #e5e7eb',
      background: '#fff',
      cursor: 'default',
      color: '#475569',
    },
    tag: {
      display: 'inline-block',
      fontSize: 12,
      color: '#10b981',
      background: 'rgba(16,185,129,0.12)',
      padding: '2px 8px',
      borderRadius: 999,
      marginLeft: 8,
    },
  };

  const focusGreen: React.CSSProperties = {
    boxShadow: '0 0 0 4px rgba(16,185,129,0.15)',
    borderColor: '#86efac',
  };

  const onFocus = (e: React.FocusEvent<HTMLElement>) => {
    Object.assign((e.target as HTMLElement).style, focusGreen);
  };
  const onBlur = (e: React.FocusEvent<HTMLElement>) => {
    (e.target as HTMLElement).style.boxShadow = '';
    (e.target as HTMLElement).style.borderColor = '#e5e7eb';
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.card}>
        <h1 style={styles.title}>
          Atividade: Matemática Básica <span style={styles.tag}>Exemplo</span>
        </h1>
        <p style={styles.muted}>Resolva os itens abaixo. Este é um formulário estático.</p>

        <form onSubmit={(e) => e.preventDefault()}>
          <fieldset style={styles.fieldset}>
            <legend style={styles.legend}>Identificação</legend>
            <div style={styles.grid2 as React.CSSProperties}>
              <div>
                <label htmlFor="aluno" style={styles.label}>Aluno</label>
                <input id="aluno" name="aluno" type="text" placeholder="Nome do aluno" style={styles.input}
                       onFocus={onFocus} onBlur={onBlur} />
              </div>
              <div>
                <label htmlFor="serie" style={styles.label}>Série</label>
                <select id="serie" name="serie" style={styles.input as React.CSSProperties}
                        onFocus={onFocus} onBlur={onBlur}>
                  <option value="">Selecione...</option>
                  <option>6º ano</option>
                  <option>7º ano</option>
                  <option>8º ano</option>
                  <option>9º ano</option>
                </select>
              </div>
            </div>
          </fieldset>

          <fieldset style={styles.fieldset}>
            <legend style={styles.legend}>Questões</legend>

            <div>
              <label style={styles.label}>1) Marque as alternativas corretas (pode haver mais de uma): 12 é múltiplo de...</label>
              <label style={styles.label}><input type="checkbox" name="q1_2" /> 2</label>
              <label style={styles.label}><input type="checkbox" name="q1_3" /> 3</label>
              <label style={styles.label}><input type="checkbox" name="q1_4" /> 4</label>
              <label style={styles.label}><input type="checkbox" name="q1_5" /> 5</label>
            </div>

            <div style={styles.grid3 as React.CSSProperties}>
              <div>
                <label htmlFor="q2" style={styles.label}>2) Calcule: 7 + 8 =</label>
                <input id="q2" name="q2" type="number" placeholder="Resposta" style={styles.input}
                       onFocus={onFocus} onBlur={onBlur} />
              </div>
              <div>
                <label htmlFor="q3" style={styles.label}>3) Calcule: 9 × 6 =</label>
                <input id="q3" name="q3" type="number" placeholder="Resposta" style={styles.input}
                       onFocus={onFocus} onBlur={onBlur} />
              </div>
              <div>
                <label htmlFor="q4" style={styles.label}>4) Calcule: 45 ÷ 5 =</label>
                <input id="q4" name="q4" type="number" placeholder="Resposta" style={styles.input}
                       onFocus={onFocus} onBlur={onBlur} />
              </div>
            </div>

            <div>
              <label htmlFor="q5" style={styles.label}>5) Explique com suas palavras o que é um número primo.</label>
              <textarea id="q5" name="q5" placeholder="Escreva sua explicação"
                        style={{ ...styles.input, minHeight: 96, resize: 'vertical' }}
                        onFocus={onFocus} onBlur={onBlur} />
            </div>

            <div>
              <label style={styles.label}>6) Ordem crescente: arraste mentalmente os números para esta ordem (apenas ilustrativo)</label>
              <div style={styles.chips} aria-label="Ordem crescente (exemplo)">
                <span style={styles.chip}>7</span>
                <span style={styles.chip}>2</span>
                <span style={styles.chip}>9</span>
                <span style={styles.chip}>4</span>
              </div>
            </div>
          </fieldset>

          <fieldset style={styles.fieldset}>
            <legend style={styles.legend}>Finalização</legend>
            <p style={styles.muted}>Os botões a seguir são apenas demonstrativos.</p>
            <div style={styles.actions}>
              <button type="button" style={styles.btn}>Somente Exemplo</button>
              <button type="reset" style={styles.btn}>Limpar</button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
};

export default AtividadeSimples2;
