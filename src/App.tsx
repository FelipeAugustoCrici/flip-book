import React, {useRef} from 'react';
import BookSelector, {BookInfo} from './components/BookSelector';
import FlipbookViewer from "./components/FlipBook";
import FlipToolbar from "./components/FlipToolbar";
import AtividadeSimples1 from "./components/AtividadeSimples1";
import AtividadeSimples2 from "./components/AtividadeSimples2";


if (navigator.userAgent.includes('iPhone') || navigator.userAgent.includes('iPad')) {
    alert('Instale o app para uma melhor experiência');
}

const App: React.FC = () => {
    const flipRef = useRef<any>(null);

    const [selected, setSelected] = React.useState<BookInfo | null>(null);
    const [activitiesUrl, setActivitiesUrl] = React.useState<string | null>(null);
    const [resumePage, setResumePage] = React.useState<number | null>(null);
    const HEIGHT_RATIO = 0.8;
    const MIN_HEIGHT = 400;
    const MAX_HEIGHT = 1200;

    const calcHeight = () => {
        const h = Math.round((typeof window !== 'undefined' ? window.innerHeight : 800) * HEIGHT_RATIO);
        return Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, h));
    };

    const [viewerHeight, setViewerHeight] = React.useState<number>(calcHeight);

    React.useEffect(() => {
        const onResize = () => setViewerHeight(calcHeight());
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        selected ? (
            <>
                <button
                    className='ft-btn ft-quiet' style={{marginBottom: 8}}
                    onClick={
                        () => {
                            setActivitiesUrl(null);
                            setSelected(null)
                        }
                    }
                >
                    voltar
                </button>
                <FlipToolbar
                    flipRef={flipRef}
                    activitiesOpen={!!activitiesUrl}
                    onCloseActivities={() => {
                        const cur = flipRef.current?.getCurrentPage?.();
                        if (typeof cur === 'number') setResumePage(cur);
                        setActivitiesUrl(null);
                    }}
                    style={{marginBottom: 8}}
                />
                <div style={{display: 'flex', gap: 12}}>
                    <div style={{flex: '1 1 0', minWidth: 0}}>
                        <FlipbookViewer
                            pdfUrl={selected.file}
                            ref={flipRef}
                            width={900}
                            height={viewerHeight}
                            onLinkClick={(url) => {
                                const cur = flipRef.current?.getCurrentPage?.();
                                if (typeof cur === 'number') setResumePage(cur);
                                setActivitiesUrl(url);
                            }}
                            activitiesUrl={!!activitiesUrl}
                            startPageOverride={resumePage ?? undefined}
                        />
                    </div>
                    {activitiesUrl && (
                        <div
                            style={{
                                flex: '1 1 0',
                                minWidth: 0,
                                borderLeft: '1px solid #ddd',
                                paddingLeft: 8,
                                // manter a área de atividades com o mesmo tamanho (altura) do livro
                                height: viewerHeight,
                                // se o conteúdo for maior que a área, rolar internamente
                                overflowY: 'auto',
                                overflowX: 'hidden'
                            }}
                        >
                            <div style={{marginBottom: 8, fontWeight: 600}}>Atividades</div>
                            {activitiesUrl === 'https://www.infobooks.org/authors/classic/henry-james-books/?utm_source=PDF' ?  (
                                <AtividadeSimples1 />
                            ) : (
                                <AtividadeSimples2 />
                            )}
                        </div>
                    )}
                </div>
            </>
        ) : (
            <BookSelector
                onSelect={(bk) => {
                    setActivitiesUrl(null);
                    setResumePage(0);
                    setSelected(bk);
                }}
                header={(
                    <div className="p-3 border-b bg-white">
                        <div className="max-w-4xl mx-auto flex items-center justify-between">
                            <div className="text-sm text-slate-600">Biblioteca</div>
                        </div>
                    </div>
                )}
            />
        )
    );
};

export default App;