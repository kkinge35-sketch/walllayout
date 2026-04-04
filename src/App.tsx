import { useState, useCallback, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { 
  Download, Share2, Eye, EyeOff, RotateCcw, 
  Plus, Home, ChefHat, Refrigerator, Check, Send, ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import type { WallConfig } from '@/types/kitchen';
import { KitchenPreview } from '@/components/KitchenPreview';
import { WallConfiguration } from '@/components/WallConfiguration';
import './App.css';

// Configuration
const CONFIG = {
  BIN_ID: '69c405f9b7ec241ddca15ae7',
  API_KEY: '$2a$10$5E5GZHhhA/o2iC5u1Ss.ruW/DtCeCTtkheRxzt.NkpSZ1qBd6hYWW'
};

const TELEGRAM_BOT_ID = 'Tuan_0314bot';

// Generate random submission ID
const generateSubmissionId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const defaultWall = (id: string, position: 'main' | 'left' | 'right', connected: boolean = true): WallConfig => ({
  id,
  width: 120,
  height: 96,
  position,
  connected,
  window: {
    enabled: true,
    width: 30,
    height: 40,
    fromWall: 'left',
    distance: 45,
  },
  sink: {
    enabled: true,
    fromWall: 'left',
    position: 'w',
    width: 33,
  },
  dishwasher: {
    enabled: false,
    position: 'right',
  },
  stove: {
    enabled: true,
    fromWall: 'left',
    position: 'c',
    width: 30,
  },
  fridge: {
    enabled: false,
    fromWall: 'right',
    width: 36,
    height: 72,
    position: 'c',
  },
});

function App() {
  const [walls, setWalls] = useState<WallConfig[]>([defaultWall('wall-1', 'main')]);
  const [previewScale, setPreviewScale] = useState(2.5);
  const [endCondition, setEndCondition] = useState<'open-both' | 'open-left' | 'open-right' | 'wall-to-wall'>('open-both');
  const [showPreview, setShowPreview] = useState(true);
  const [addWallDialogOpen, setAddWallDialogOpen] = useState(false);
  const [newWallPosition, setNewWallPosition] = useState<'left' | 'right'>('right');
  const [newWallConnected, setNewWallConnected] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [submissionId, setSubmissionId] = useState('');

  // Reset connection type to 'Connected' when dialog opens
  useEffect(() => {
    if (addWallDialogOpen) {
      setNewWallConnected(true);
    }
  }, [addWallDialogOpen]);

  // Save to JSONBin
  const saveToCloud = useCallback(async () => {
    setIsSaving(true);
    const id = generateSubmissionId();
    setSubmissionId(id);
    
    const data = {
      submissionId: id,
      timestamp: new Date().toISOString(),
      walls,
      previewScale,
      endCondition,
    };
    
    try {
      const response = await fetch(`https://api.jsonbin.io/v3/b/${CONFIG.BIN_ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Master-Key': CONFIG.API_KEY,
        },
        body: JSON.stringify(data),
      });
      
      if (response.ok) {
        setSaveSuccess(true);
        toast.success('Kitchen layout saved successfully!');
      } else {
        const errorData = await response.json();
        console.error('JSONBin error:', errorData);
        toast.error('Failed to save. Please try again.');
      }
    } catch (error) {
      console.error('Network error:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [walls, previewScale, endCondition]);

  // Go back to Telegram
  const goToTelegram = useCallback(() => {
    const message = `My submission ID is ${submissionId}`;
    const telegramUrl = `https://t.me/${TELEGRAM_BOT_ID}?start=${encodeURIComponent(message)}`;
    window.location.href = telegramUrl;
  }, [submissionId]);

  // Continue editing
  const continueEditing = useCallback(() => {
    setSaveSuccess(false);
    setSubmissionId('');
  }, []);

  const updateWall = useCallback((wallId: string, updates: Partial<WallConfig>) => {
    setWalls(prev => prev.map(w => w.id === wallId ? { ...w, ...updates } : w));
  }, []);

  const updateWallAppliance = useCallback((wallId: string, appliance: keyof WallConfig, value: unknown) => {
    setWalls(prev => prev.map(w => 
      w.id === wallId ? { ...w, [appliance]: value } : w
    ));
  }, []);

  const addWall = useCallback(() => {
    const newId = `wall-${walls.length + 1}`;
    const newWall = defaultWall(newId, newWallPosition, newWallConnected);
    
    if (newWallPosition === 'left') {
      setWalls(prev => [newWall, ...prev.map(w => ({ ...w, position: w.position === 'main' ? 'right' : w.position }))]);
    } else {
      setWalls(prev => [...prev.map(w => ({ ...w, position: w.position === 'main' ? 'left' : w.position })), newWall]);
    }
    
    setAddWallDialogOpen(false);
    toast.success(`New ${newWallConnected ? 'connected' : 'separate'} wall added to the ${newWallPosition}!`);
  }, [walls.length, newWallPosition, newWallConnected]);

  const removeWall = useCallback((wallId: string) => {
    if (walls.length <= 1) {
      toast.error('Cannot remove the last wall');
      return;
    }
    setWalls(prev => prev.filter(w => w.id !== wallId));
    toast.success('Wall removed');
  }, [walls.length]);

  const resetAll = useCallback(() => {
    setWalls([defaultWall('wall-1', 'main')]);
    setPreviewScale(2.5);
    setEndCondition('open-both');
    toast.info('Form reset to defaults');
  }, []);

  const downloadLayout = useCallback(() => {
    const svg = document.querySelector('#kitchen-preview-svg');
    if (!svg) {
      toast.error('Preview not found');
      return;
    }
    
    try {
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      const img = new Image();
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        
        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `kitchen-layout-${Date.now()}.png`;
        link.href = pngUrl;
        link.click();
        toast.success('Kitchen layout downloaded!');
      };
      img.src = url;
    } catch {
      toast.error('Failed to download preview');
    }
  }, []);

  const shareLayout = useCallback(async () => {
    const shareData = {
      title: 'My Kitchen Layout',
      text: `Check out my kitchen design with ${walls.length} wall${walls.length > 1 ? 's' : ''}!`,
      url: window.location.href,
    };
    
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success('Shared successfully!');
      } catch {}
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  }, [walls.length]);

  // Success Page
  if (saveSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          {/* Success Icon */}
          <div className="w-20 h-20 bg-green-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Check className="w-10 h-10 text-white" />
          </div>
          
          {/* Success Message */}
          <h1 className="text-2xl font-bold text-green-600 mb-2">Submitted Successfully!</h1>
          <p className="text-slate-600 mb-8">Your kitchen layout has been saved.</p>
          
          {/* Submission ID Card */}
          <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 mb-8">
            <p className="text-sm text-green-800 mb-2">Your Submission ID:</p>
            <p className="text-3xl font-bold text-green-600 tracking-wider mb-3">{submissionId}</p>
            <p className="text-xs text-green-700">
              Tell Kimi Claw: &quot;My submission ID is {submissionId}&quot;
            </p>
          </div>
          
          {/* Action Buttons */}
          <div className="space-y-3">
            <Button 
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3"
              onClick={goToTelegram}
            >
              <Send className="w-5 h-5 mr-2" />
              Back to Telegram
            </Button>
            <Button 
              variant="outline"
              className="w-full py-3"
              onClick={continueEditing}
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Continue Editing
            </Button>
          </div>
        </div>
        <Toaster position="top-center" richColors />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <Home className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">Single Wall Kitchen</h1>
                <p className="text-xs text-slate-500">Design your layout</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={downloadLayout} className="gap-2">
                <Download className="w-4 h-4" />
                Download
              </Button>
              <Button variant="outline" size="sm" onClick={shareLayout} className="gap-2">
                <Share2 className="w-4 h-4" />
                Share
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowPreview(!showPreview)} className="gap-2">
                {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showPreview ? 'Hide' : 'Show'}
              </Button>
              <Button variant="outline" size="sm" onClick={resetAll} className="gap-2">
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Live Preview */}
      {showPreview && (
        <div className="bg-slate-100 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Card className="border-0 shadow-xl overflow-hidden">
              <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <h3 className="font-bold text-sm">Live Preview</h3>
                </div>
                <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-0 text-xs">
                  Real-time
                </Badge>
              </div>
              <CardContent className="p-0 bg-slate-100">
                <KitchenPreview 
                  walls={walls} 
                  previewScale={previewScale} 
                  endCondition={endCondition}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Global Settings */}
        <Card className="border-0 shadow-lg mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-md">
                <ChefHat className="w-5 h-5" />
              </div>
              <CardTitle className="text-lg">Global Settings</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-700">End Condition</Label>
                <Select value={endCondition} onValueChange={(v) => setEndCondition(v as typeof endCondition)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open-both">Open both</SelectItem>
                    <SelectItem value="open-left">Open left</SelectItem>
                    <SelectItem value="open-right">Open right</SelectItem>
                    <SelectItem value="wall-to-wall">Wall to wall</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-slate-500 leading-tight">
                  {endCondition === 'open-both' && 'No walls at either end - open to adjacent spaces'}
                  {endCondition === 'open-left' && 'Wall on left end, open on right side'}
                  {endCondition === 'open-right' && 'Wall on right end, open on left side'}
                  {endCondition === 'wall-to-wall' && 'Walls at both ends - enclosed space'}
                </p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-700">Preview Scale (px/in)</Label>
                <div className="flex items-center gap-2">
                  <Slider
                    value={[previewScale]}
                    onValueChange={([v]) => setPreviewScale(v)}
                    min={1}
                    max={5}
                    step={0.5}
                    className="flex-1"
                  />
                  <span className="text-xs font-medium text-slate-700 w-10 text-right">{previewScale}</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-700">Number of Walls</Label>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-sm px-3 py-1">
                    {walls.length}
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setAddWallDialogOpen(true)}
                    className="gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add Wall
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Wall Configurations */}
        <div className="space-y-4">
          {walls.map((wall, index) => (
            <WallConfiguration
              key={wall.id}
              wall={wall}
              wallNumber={index + 1}
              onUpdate={(updates) => updateWall(wall.id, updates)}
              onUpdateAppliance={(appliance, value) => updateWallAppliance(wall.id, appliance, value)}
              onRemove={() => removeWall(wall.id)}
              canRemove={walls.length > 1}
            />
          ))}
        </div>

        {/* Spacing Info */}
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-bold mt-0.5">i</div>
            <div>
              <p className="text-sm font-medium text-amber-800">Spacing Guidelines:</p>
              <p className="text-xs text-amber-700 mt-1">
                Sink+Stove (no DW): min 35" | With DW: min 58" | Fridge clearance: min 36"
              </p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <Button 
          className="w-full mt-6 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3"
          onClick={saveToCloud}
          disabled={isSaving}
        >
          {isSaving ? (
            <>
              <div className="w-5 h-5 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Refrigerator className="w-5 h-5 mr-2" />
              Save to Cloud
            </>
          )}
        </Button>
      </main>

      {/* Add Wall Dialog */}
      <Dialog open={addWallDialogOpen} onOpenChange={setAddWallDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Wall</DialogTitle>
            <DialogDescription>
              Select where you want to add the new wall relative to the existing layout.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Wall Position</Label>
              <div className="flex gap-4">
                <Button
                  variant={newWallPosition === 'left' ? 'default' : 'outline'}
                  className="flex-1 gap-2"
                  onClick={() => setNewWallPosition('left')}
                >
                  <div className="w-4 h-4 border-2 border-current rounded" />
                  Left Side
                </Button>
                <Button
                  variant={newWallPosition === 'right' ? 'default' : 'outline'}
                  className="flex-1 gap-2"
                  onClick={() => setNewWallPosition('right')}
                >
                  <div className="w-4 h-4 border-2 border-current rounded" />
                  Right Side
                </Button>
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">Connection Type</Label>
              <div className="flex gap-4">
                <Button
                  variant={newWallConnected ? 'default' : 'outline'}
                  className="flex-1 gap-2"
                  onClick={() => setNewWallConnected(true)}
                >
                  <div className="w-4 h-4 border-2 border-current rounded flex items-center justify-center">
                    {newWallConnected && <Check className="w-3 h-3" />}
                  </div>
                  Connected
                </Button>
                <Button
                  variant={!newWallConnected ? 'default' : 'outline'}
                  className="flex-1 gap-2"
                  onClick={() => setNewWallConnected(false)}
                >
                  <div className="w-4 h-4 border-2 border-current rounded flex items-center justify-center">
                    {!newWallConnected && <Check className="w-3 h-3" />}
                  </div>
                  Separate
                </Button>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {newWallConnected 
                  ? 'The new wall will be connected to the existing layout (L-shape style)' 
                  : 'The new wall will be separate from the existing layout (island style)'}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddWallDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={addWall}>
              Add Wall
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster position="top-center" richColors />
    </div>
  );
}

export default App;
