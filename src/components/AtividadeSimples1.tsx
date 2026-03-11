import React from 'react';

/**
 * Exemplo de formulário estático (sem envio) para ser usado como componente React.
 * Pode ser renderizado diretamente no app em vez de um iframe.
 */
const AtividadeSimples1: React.FC = () => {
  const styles: Record<string, React.CSSProperties> = {
    wrap: {
      maxWidth: 860,
      margin: '0 auto',
      padding: 24,
      fontFamily:
        'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"',
      color: '#0f172a',
      background: '#f8fafc',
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
    textarea: { minHeight: 96, resize: 'vertical' as const },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
    actions: { display: 'flex', gap: 8, marginTop: 12 },
    btn: {
      padding: '10px 14px',
      borderRadius: 8,
      border: '1px solid #e5e7eb',
      background: '#fff',
      cursor: 'default',
      color: '#475569',
    },
    badge: {
      display: 'inline-block',
      fontSize: 12,
      color: '#2563eb',
      background: 'rgba(37,99,235,0.10)',
      padding: '2px 8px',
      borderRadius: 999,
      marginLeft: 8,
    },
  };

  const onFocusStyle: React.CSSProperties = {
    boxShadow: '0 0 0 4px rgba(37,99,235,0.15)',
    borderColor: '#93c5fd',
  };

  // Pequeno helper para aplicar foco estilizado
  const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
    Object.assign((e.target as HTMLElement).style, onFocusStyle);
  };
  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    (e.target as HTMLElement).style.boxShadow = '';
    (e.target as HTMLElement).style.borderColor = '#e5e7eb';
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.card}>
        <h1 style={styles.title}>
          Atividade: Interpretação de Texto <span style={styles.badge}>Exemplo</span>
        </h1>
        <p style={styles.muted}>
          Preencha os campos abaixo. Esta página é apenas um mock para demonstração.
        </p>

        <form onSubmit={(e) => e.preventDefault()}>
          <fieldset style={styles.fieldset}>
            <legend style={styles.legend}>Identificação</legend>
            <div style={styles.row as React.CSSProperties}>
              <div>
                <label htmlFor="nome" style={styles.label}>Nome</label>
                <input id="nome" name="nome" type="text" placeholder="Seu nome completo" style={styles.input}
                       onFocus={handleFocus} onBlur={handleBlur} />
              </div>
              <div>
                <label htmlFor="turma" style={styles.label}>Turma</label>
                <input id="turma" name="turma" type="text" placeholder="Ex.: 7º A" style={styles.input}
                       onFocus={handleFocus} onBlur={handleBlur} />
              </div>
            </div>
          </fieldset>

          <fieldset style={styles.fieldset}>
            <legend style={styles.legend}>Questões</legend>

            <label style={styles.label}>1) De acordo com o texto, o personagem principal estava:</label>
            <div>
              <label style={styles.label}><input type="radio" name="q1" /> Feliz e confiante</label>
              <label style={styles.label}><input type="radio" name="q1" /> Preocupado com um desafio</label>
              <label style={styles.label}><input type="radio" name="q1" /> Indiferente à situação</label>
            </div>

            <label htmlFor="q2" style={styles.label}>
              2) Responda em uma frase: qual foi o ponto de virada da história?
            </label>
            <textarea id="q2" name="q2" placeholder="Digite sua resposta curta"
                      style={{ ...styles.input, ...styles.textarea }} onFocus={handleFocus} onBlur={handleBlur} />

            <label style={styles.label}>3) Verdadeiro ou Falso: O final foi aberto à interpretação.</label>
            <div>
              <label style={styles.label}><input type="radio" name="q3" /> Verdadeiro</label>
              <label style={styles.label}><input type="radio" name="q3" /> Falso</label>
            </div>
          </fieldset>

          <fieldset style={styles.fieldset}>
            <legend style={styles.legend}>Comentários</legend>
            <label htmlFor="obs" style={styles.label}>Observações (opcional)</label>
            <textarea id="obs" name="obs" placeholder="Deixe um comentário opcional"
                      style={{ ...styles.input, ...styles.textarea }} onFocus={handleFocus} onBlur={handleBlur} />
            <p style={{ ...styles.muted, marginTop: 8 }}>
              Este formulário é apenas ilustrativo. O botão abaixo não envia dados.
            </p>
            <div style={styles.actions}>
              <button type="button" style={styles.btn} title="Apenas demonstração">Somente Exemplo</button>
              <button type="reset" style={styles.btn}>Limpar</button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
};

export default AtividadeSimples1;
