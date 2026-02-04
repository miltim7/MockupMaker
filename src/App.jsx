import { useState, useRef } from 'react';
import './App.css';
import { Icon } from './components/Icons';
import { UploadGrid } from './components/UploadGrid';
import { EditorPanel } from './components/EditorPanel';
import { CustomModal } from './components/CustomModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { 
  loadImg, extractColor, hexToRgb, getContrastColor,
  renderTrio, renderLayers, renderSplit 
} from './utils/canvasEngine';

function App() {
  const [tab, setTab] = useState('trio');
  const [files, setFiles] = useState({ desktop: null, tablet: null, mobile: null, split: null });
  const [previews, setPreviews] = useState({ desktop: null, tablet: null, mobile: null, split: null });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [zoom, setZoom] = useState(null);
  
  const [format, setFormat] = useState('png');
  const [editor, setEditor] = useState({ text: '', color: '#000000', rgb: {r:0,g:0,b:0}, textColor: '#ffffff' });
  
  const canvasRef = useRef(null);
  const mockupRef = useRef(null);

  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'alert', onConfirm: null });

  const openModal = (title, message, type = 'alert', onConfirm = null) => {
    setModal({ isOpen: true, title, message, type, onConfirm });
  };

  const closeModal = () => {
    setModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleUpload = (key, e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (ev) => { setPreviews(prev => ({ ...prev, [key]: ev.target.result })); };
    reader.readAsDataURL(file);
    
    setFiles(prev => ({ ...prev, [key]: file }));
    
    if(e.target.value) e.target.value = ''; 
  };

  const handleRemove = (key, e) => {
    if(e) e.preventDefault(); 
    setFiles(prev => ({ ...prev, [key]: null }));
    setPreviews(prev => ({ ...prev, [key]: null }));
  };

  const handleReset = () => {
    openModal(
      'Сбросить всё?',
      'Вы уверены, что хотите удалить все файлы и начать заново?',
      'confirm',
      () => {
        setFiles({ desktop: null, tablet: null, mobile: null, split: null });
        setPreviews({ desktop: null, tablet: null, mobile: null, split: null });
        setResult(null);
        setEditor({ text: '', color: '#000000', rgb: {r:0,g:0,b:0}, textColor: '#ffffff' });
        setFormat('png');
      }
    );
  };

  const handleBgColorChange = (e) => {
    const hex = e.target.value;
    const rgb = hexToRgb(hex);
    const contrastText = getContrastColor(hex);
    setEditor(prev => ({ ...prev, color: hex, rgb: rgb, textColor: contrastText }));
  };

  const handleFormatChange = (newFormat) => {
    setFormat(newFormat);
    if (result) {
        generateImage(editor, newFormat);
    }
  };

  const runGeneration = async () => {
    if (loading) return;
    setLoading(true);
    setResult(null);

    if (!mockupRef.current) mockupRef.current = await loadImg('/mockup_trio.png');

    setTimeout(async () => {
      try {
          let mainImg = null;

          if (tab === 'split') {
              mainImg = await loadImg(files.split);
          } else {
              const imgSource = files.desktop || files.tablet || files.mobile;
              if (imgSource) {
                  mainImg = await loadImg(imgSource);
              }
          }

          if (!mainImg) throw new Error("Image missing");

          const brand = extractColor(mainImg);
          const hex = "#" + ((1 << 24) + (brand.r << 16) + (brand.g << 8) + brand.b).toString(16).slice(1);
          const txtColor = getContrastColor(hex);
          
          const initialEditor = { text: '', color: hex, rgb: brand, textColor: txtColor };
          setEditor(initialEditor);

          await generateImage(initialEditor, 'png');
      } catch (error) {
          console.error(error);
          openModal('Ошибка', 'Пожалуйста, загрузите хотя бы одно изображение!', 'alert');
      } finally {
          setLoading(false);
      }
    }, 100);
  };

  const handleUpdate = async () => {
      setLoading(true);
      setTimeout(async () => {
          await generateImage(editor, format);
          setLoading(false);
      }, 50);
  };

  const generateImage = async (currentEditor, currentFormat) => {
      const cvs = canvasRef.current;
      let url = null;
      
      const [iD, iT, iM] = await Promise.all([loadImg(files.desktop), loadImg(files.tablet), loadImg(files.mobile)]);
      const splitImg = await loadImg(files.split);

      if (tab === 'trio') {
          url = renderTrio(cvs, iD, iT, iM, currentEditor.rgb, currentEditor.text, currentEditor.textColor, currentFormat);
      } 
      else if (tab === 'layers') {
          url = renderLayers(cvs, iD, iT, iM, currentEditor.rgb, currentEditor.text, currentEditor.textColor, currentFormat);
      } 
      else if (tab === 'split' && splitImg) {
          url = renderSplit(cvs, splitImg, currentEditor.rgb, currentEditor.text, currentEditor.textColor, currentFormat);
      }

      if(url) setResult(url);
  };

  const hasFiles = tab === 'split' 
    ? !!files.split 
    : (!!files.desktop || !!files.tablet || !!files.mobile);

  return (
    <div className="app-wrapper">
      {loading && <div className="loading">Генерация...</div>}
      
      <Hero />

      <header>
        <div className="nav-tabs">
            <button className={`nav-item ${tab==='trio'?'active':''}`} onClick={()=>{setTab('trio'); setResult(null);}}><Icon.Desktop/> Trio</button>
            <button className={`nav-item ${tab==='layers'?'active':''}`} onClick={()=>{setTab('layers'); setResult(null);}}><Icon.Layers/> Cascade</button>
            <button className={`nav-item ${tab==='split'?'active':''}`} onClick={()=>{setTab('split'); setResult(null);}}><Icon.Split/> Split</button>
        </div>
      </header>

      <div className="workspace">
        <UploadGrid 
            tab={tab} 
            files={files} 
            previews={previews} 
            onUpload={handleUpload} 
            onRemove={handleRemove} 
        />

        <div className="action-bar">
            {hasFiles && (
              <button className="btn-reset" onClick={handleReset} title="Сбросить всё">
                <Icon.Trash/> Сброс
              </button>
            )}

            <button className="btn-generate" onClick={runGeneration} disabled={!hasFiles}>
              <Icon.Magic/> Сгенерировать
            </button>
        </div>

        {result && (
          <div className="editor-container">
             <div className="editor-preview">
                <img src={result} className="result-img" onClick={()=>setZoom(result)} alt="Result" />
             </div>
             <EditorPanel 
                editor={editor} 
                setEditor={setEditor} 
                onUpdate={handleUpdate} 
                resultUrl={result}
                onBgChange={handleBgColorChange}
                format={format}
                setFormat={handleFormatChange}
             />
          </div>
        )}
      </div>

      <Footer />

      <CustomModal 
        isOpen={modal.isOpen}
        onClose={closeModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        onConfirm={modal.onConfirm}
      />

      {zoom && <div className="modal" onClick={()=>setZoom(null)}><img src={zoom} alt="Full view" /></div>}
      <canvas ref={canvasRef} style={{display:'none'}} />
    </div>
  );
}

export default App;