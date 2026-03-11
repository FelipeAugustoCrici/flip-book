import React, { useEffect, useState } from 'react';
import './BookSelector.css';

export type BookInfo = {
    title: string;
    file: string;
};

type Props = {
    onSelect: (book: BookInfo) => void;
    manifestUrl?: string;
    header?: React.ReactNode;
};

const DEFAULT_MANIFEST = '/assets/manifest.json';

const BookSelector: React.FC<Props> = ({ onSelect, manifestUrl = DEFAULT_MANIFEST, header }) => {
    const [books, setBooks] = useState<BookInfo[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setError(null);
        fetch(manifestUrl)
            .then(async (res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = (await res.json()) as BookInfo[];
                if (!Array.isArray(data)) throw new Error('Manifest inválido');
                if (isMounted) setBooks(data);
            })
            .catch((e) => {
                if (isMounted) setError(e?.message || 'Erro ao carregar manifest');
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });
        return () => {
            isMounted = false;
        };
    }, [manifestUrl]);

    if (loading) {
        return (
            <div className="bs-full-center">
                <div className="bs-muted">Carregando livros…</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bs-full-center">
                <div className="bs-error">Falha ao carregar livros: {error}</div>
            </div>
        );
    }

    return (
        <div className="bs-root">
            {header}
            <div className="bs-container">
                <h1 className="bs-title">Escolha um livro</h1>
                <ul className="bs-grid">
                    {books.map((bk) => (
                        <li key={bk.file} className="bs-item">
                            <button
                                className="bs-card"
                                onClick={() => onSelect(bk)}
                            >
                                <div className="bs-card-title">{bk.title}</div>
                                <div className="bs-card-sub">{bk.file}</div>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default BookSelector;