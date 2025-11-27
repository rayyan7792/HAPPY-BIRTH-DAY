import React, { useState, useEffect, useRef } from 'react';
import { LogOut, FileText, Plus, Printer, Trash2, Save, Download, File, AlertCircle } from 'lucide-react';
import * as docxRaw from 'docx';
import * as fileSaverRaw from 'file-saver';

// --- SAFE IMPORT LOGIC ---
// Browsers/CDNs handle ES modules differently. We check if exports are hidden inside '.default'
const docx = (docxRaw as any).default || docxRaw;
const saveAs = (fileSaverRaw as any).saveAs || (fileSaverRaw as any).default || fileSaverRaw;

// Destructure mostly used components safely. 
// If docx failed to load entirely, we provide fallback objects to prevent white-screen crash during render.
const { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  AlignmentType, 
  ImageRun, 
  Table, 
  TableRow, 
  TableCell, 
  BorderStyle, 
  WidthType 
} = docx || {}; 

// --- Types ---
interface Assignment {
  id: string;
  number: string;
  name: string;
  courseCode: string;
  courseName: string;
  studentName: string;
  studentID: string;
  pages: string[]; // HTML content for each page
  createdAt: number;
}

// --- Utilities ---
const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

// --- Components ---

export const RaynexPortal: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [currentAssignmentId, setCurrentAssignmentId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('raynex_assignments');
    if (saved) {
      try {
        setAssignments(JSON.parse(saved));
      } catch (e) { console.error("Failed to load assignments", e); }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('raynex_assignments', JSON.stringify(assignments));
  }, [assignments]);

  const handleCreate = (data: Partial<Assignment>) => {
    const newAssignment: Assignment = {
      id: Date.now().toString(),
      number: data.number || '1',
      name: data.name || 'Untitled',
      courseCode: data.courseCode || '',
      courseName: data.courseName || '',
      studentName: data.studentName || '',
      studentID: data.studentID || '',
      pages: [''], // Start with one content page
      createdAt: Date.now(),
    };
    setAssignments([...assignments, newAssignment]);
    setShowCreateModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this assignment?')) {
      setAssignments(assignments.filter(a => a.id !== id));
    }
  };

  const openAssignment = (id: string) => {
    setCurrentAssignmentId(id);
    setView('editor');
  };

  const updateAssignment = (id: string, updatedPages: string[]) => {
    setAssignments(prev => prev.map(a => a.id === id ? { ...a, pages: updatedPages } : a));
  };

  const currentAssignment = assignments.find(a => a.id === currentAssignmentId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-purple-500/30">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 z-0"></div>

      {view === 'dashboard' && (
        <div className="relative z-10 max-w-7xl mx-auto p-6">
          <header className="flex justify-between items-center mb-12 border-b border-slate-800 pb-6">
            <div>
               <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                 Raynex Digital Portal
               </h1>
               <p className="text-slate-500 text-sm mt-1">Assignment Management System</p>
            </div>
            <button onClick={onLogout} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
              <LogOut size={18} /> Logout
            </button>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Create Card */}
            <div 
              onClick={() => setShowCreateModal(true)}
              className="bg-slate-900/50 border border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-800/50 hover:border-purple-500/50 transition-all group h-64"
            >
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Plus className="text-purple-400" size={32} />
              </div>
              <span className="text-slate-300 font-medium">Create New Assignment</span>
            </div>

            {/* Assignment Cards */}
            {assignments.map(a => (
              <div key={a.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between hover:shadow-[0_0_20px_rgba(0,0,0,0.3)] transition-all h-64 group relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(a.id); }} className="text-red-400 hover:text-red-300">
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <div onClick={() => openAssignment(a.id)} className="cursor-pointer flex-1">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="bg-purple-900/30 text-purple-300 text-xs px-2 py-1 rounded border border-purple-500/20">
                      #{a.number}
                    </span>
                    <span className="text-slate-500 text-xs">{a.courseCode}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">{a.name}</h3>
                  <p className="text-slate-400 text-sm mb-4">{a.studentName}</p>
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800/50">
                   <span className="text-xs text-slate-500 flex items-center gap-1">
                     <File size={12} /> {a.pages.length + 1} Pages
                   </span>
                   <button 
                     onClick={() => openAssignment(a.id)}
                     className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                   >
                     Edit <FileText size={14} />
                   </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'editor' && currentAssignment && (
        <Editor 
          assignment={currentAssignment} 
          onSave={(pages) => updateAssignment(currentAssignment.id, pages)}
          onBack={() => setView('dashboard')}
        />
      )}

      {showCreateModal && (
        <CreateModal onClose={() => setShowCreateModal(false)} onCreate={handleCreate} />
      )}

      <footer className="fixed bottom-4 right-6 text-xs text-slate-700 pointer-events-none">
        Made by Rayyan
      </footer>
    </div>
  );
};

// --- Editor Component ---

const Editor: React.FC<{ 
  assignment: Assignment; 
  onSave: (pages: string[]) => void;
  onBack: () => void; 
}> = ({ assignment, onSave, onBack }) => {
  const [pages, setPages] = useState<string[]>(assignment.pages);
  const [saving, setSaving] = useState(false);

  // Auto-save debounced
  useEffect(() => {
    const timer = setTimeout(() => {
      onSave(pages);
      setSaving(false);
    }, 2000);
    setSaving(true);
    return () => clearTimeout(timer);
  }, [pages]);

  const handlePageChange = (index: number, content: string) => {
    const newPages = [...pages];
    newPages[index] = content;
    setPages(newPages);
  };

  const addPage = () => {
    setPages([...pages, '']);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportDocx = async () => {
    if (!docx || !Document || !saveAs) {
      alert("DOCX library failed to load. Please refresh.");
      return;
    }

    try {
      const doc = new Document({
        sections: [
          {
            properties: {},
            children: [
              new Paragraph({
                children: [new TextRun({ text: "Cover Page Placeholder - See PDF for high fidelity", bold: true })],
              }),
              ...pages.flatMap((pageContent, i) => [
                new Paragraph({
                  children: [
                     new TextRun({ text: `Page ${i+1}`, break: 1 }),
                     new TextRun({ text: pageContent.replace(/<[^>]*>?/gm, '') }) 
                  ]
                })
              ])
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `${assignment.name}.docx`);
    } catch (e) {
      console.error("DOCX Export Error:", e);
      alert("Error generating DOCX. Please ensure text content is valid.");
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-900 flex flex-col">
      {/* Toolbar */}
      <div className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 p-4 flex justify-between items-center no-print">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors">
            &larr; Back
          </button>
          <div className="h-6 w-px bg-slate-800"></div>
          <h2 className="font-bold text-slate-200">{assignment.name}</h2>
          <span className="text-xs text-slate-500 ml-2">{saving ? 'Saving...' : 'Saved'}</span>
        </div>

        <div className="flex items-center gap-2">
           <button onClick={addPage} className="p-2 bg-slate-800 hover:bg-slate-700 text-purple-400 rounded-lg flex items-center gap-2 text-sm transition-colors">
             <Plus size={16} /> Add Page
           </button>
           <button onClick={handleExportDocx} className="p-2 bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-lg flex items-center gap-2 text-sm transition-colors">
             <Download size={16} /> DOCX
           </button>
           <button onClick={handlePrint} className="p-2 bg-green-600 hover:bg-green-500 text-white rounded-lg flex items-center gap-2 text-sm transition-colors shadow-lg shadow-green-900/20">
             <Printer size={16} /> PDF / Print
           </button>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 overflow-auto p-8 flex flex-col items-center gap-8 bg-slate-900">
        
        {/* Page 1: Cover Page */}
        <div className="w-[210mm] min-h-[297mm] bg-white text-black shadow-2xl relative overflow-hidden print:shadow-none print:w-full print:h-auto page-break">
            {/* Decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-green-600 rounded-bl-full opacity-90 z-0"></div>
            <div className="absolute top-4 right-4 w-56 h-56 bg-white/20 rounded-bl-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-green-600 rounded-tr-full opacity-90 z-0"></div>
            
            {/* Content */}
            <div className="relative z-10 p-12 h-full flex flex-col">
               {/* Logo Place */}
               <div className="w-24 h-24 border-2 border-green-600 rounded-full flex items-center justify-center text-green-700 font-bold text-xs text-center mb-8">
                 LOGO<br/>HERE
               </div>

               <h1 className="text-3xl font-bold text-center border-b-4 border-green-600 pb-2 mb-12 uppercase" contentEditable suppressContentEditableWarning>
                 Allama Iqbal Open University
               </h1>

               <div className="flex-1 flex flex-col justify-center">
                 <table className="w-full border-collapse border-2 border-yellow-700 mb-8">
                    <tbody>
                      <Tr label="Submission Date" value={new Date().toLocaleDateString()} />
                      <Tr label="Marks Obtained" value="" />
                      <Tr label="Teacher Signature" value="" />
                      <Tr label="Teacher Name" value="" />
                    </tbody>
                 </table>

                 <div className="h-8"></div>

                 <table className="w-full border-collapse border-2 border-yellow-700">
                    <tbody>
                      <Tr label="Subject" value={assignment.courseName} />
                      <Tr label="Assignment No" value={assignment.number} />
                      <Tr label="Student Name" value={assignment.studentName} />
                      <Tr label="Student ID" value={assignment.studentID} />
                      <Tr label="Semester" value="Spring 2024" />
                    </tbody>
                 </table>
               </div>
            </div>
        </div>

        {/* Content Pages */}
        {pages.map((content, idx) => (
           <div key={idx} className="w-[210mm] min-h-[297mm] bg-white text-black shadow-2xl relative print:shadow-none print:w-full print:h-auto page-break flex flex-col">
              <div className="flex-1 m-8 border-4 border-double border-green-600 p-8 relative flex flex-col">
                 <div className="text-center font-bold border-b border-gray-300 pb-2 mb-4">
                   Assignment: {assignment.number}
                 </div>
                 
                 <div 
                   className="flex-1 outline-none text-justify font-serif leading-relaxed whitespace-pre-wrap"
                   contentEditable
                   suppressContentEditableWarning
                   onInput={(e) => handlePageChange(idx, e.currentTarget.textContent || '')}
                 >
                   {/* We render raw text for now, in a real app would need a parser for the saved HTML */}
                   {content}
                 </div>

                 <div className="text-center text-xs text-gray-400 mt-4 pt-2 border-t border-gray-200">
                   Page {idx + 2} of {pages.length + 1}
                 </div>
              </div>
           </div>
        ))}

        <div className="h-32 no-print"></div>
      </div>
    </div>
  );
};

const Tr = ({ label, value }: { label: string, value: string }) => (
  <tr>
    <td className="border border-yellow-700 p-3 bg-blue-100 font-bold w-1/3 text-sm">{label}</td>
    <td className="border border-yellow-700 p-3 bg-blue-50 text-center font-mono" contentEditable suppressContentEditableWarning>{value}</td>
  </tr>
);

// --- Modal ---
const CreateModal: React.FC<{ onClose: () => void, onCreate: (d: any) => void }> = ({ onClose, onCreate }) => {
  const [formData, setFormData] = useState({
    number: '',
    name: '',
    courseCode: '',
    courseName: '',
    studentName: '',
    studentID: '',
  });

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md p-6 rounded-2xl shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6">Create Assignment</h2>
        <div className="space-y-4">
          <input 
            className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-purple-500 outline-none" 
            placeholder="Assignment Name (e.g. English 101)"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
          <div className="grid grid-cols-2 gap-4">
             <input 
               className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-purple-500 outline-none" 
               placeholder="Assgn. No"
               value={formData.number}
               onChange={e => setFormData({...formData, number: e.target.value})}
             />
             <input 
               className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-purple-500 outline-none" 
               placeholder="Course Code"
               value={formData.courseCode}
               onChange={e => setFormData({...formData, courseCode: e.target.value})}
             />
          </div>
          <input 
            className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-purple-500 outline-none" 
            placeholder="Course Name"
            value={formData.courseName}
            onChange={e => setFormData({...formData, courseName: e.target.value})}
          />
          <input 
            className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-purple-500 outline-none" 
            placeholder="Student Name"
            value={formData.studentName}
            onChange={e => setFormData({...formData, studentName: e.target.value})}
          />
          <input 
            className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-purple-500 outline-none" 
            placeholder="Student ID"
            value={formData.studentID}
            onChange={e => setFormData({...formData, studentID: e.target.value})}
          />
        </div>
        <div className="flex justify-end gap-3 mt-8">
           <button onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white">Cancel</button>
           <button onClick={() => onCreate(formData)} className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium">Create</button>
        </div>
      </div>
    </div>
  );
};