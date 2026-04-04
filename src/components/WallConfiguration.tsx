import { Trash2, Refrigerator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import type { WallConfig } from '@/types/kitchen';

interface WallConfigurationProps {
  wall: WallConfig;
  wallNumber: number;
  onUpdate: (updates: Partial<WallConfig>) => void;
  onUpdateAppliance: (appliance: keyof WallConfig, value: unknown) => void;
  onRemove: () => void;
  canRemove: boolean;
}

export function WallConfiguration({ 
  wall, 
  wallNumber, 
  onUpdate, 
  onUpdateAppliance,
  onRemove, 
  canRemove 
}: WallConfigurationProps) {
  const positionColors = {
    main: 'bg-blue-500',
    left: 'bg-emerald-500',
    right: 'bg-amber-500',
  };

  const positionLabels = {
    main: 'Main Wall',
    left: 'Left Extension',
    right: 'Right Extension',
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg ${positionColors[wall.position]} text-white flex items-center justify-center font-bold text-sm shadow-md`}>
              {wallNumber}
            </div>
            <div>
              <CardTitle className="text-lg">Wall {wallNumber}</CardTitle>
              <Badge variant="secondary" className="text-xs mt-0.5">
                {positionLabels[wall.position]}
              </Badge>
            </div>
          </div>
          {canRemove && (
            <Button variant="ghost" size="sm" onClick={onRemove} className="text-red-500 hover:text-red-600 hover:bg-red-50">
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Wall Dimensions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="space-y-1">
            <Label className="text-xs font-medium text-slate-700">Width (in)</Label>
            <Input
              type="number"
              value={wall.width}
              onChange={(e) => onUpdate({ width: parseInt(e.target.value) || 120 })}
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-medium text-slate-700">Height (in)</Label>
            <Input
              type="number"
              value={wall.height}
              onChange={(e) => onUpdate({ height: parseInt(e.target.value) || 96 })}
              className="h-9 text-sm"
            />
          </div>
        </div>

        {/* Window Section */}
        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">2</div>
              <span className="text-sm font-medium text-slate-700">Window</span>
            </div>
            <Switch
              checked={wall.window.enabled}
              onCheckedChange={(checked) => onUpdateAppliance('window', { ...wall.window, enabled: checked })}
            />
          </div>
          {wall.window.enabled && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">W (in)</Label>
                <Input
                  type="number"
                  value={wall.window.width}
                  onChange={(e) => onUpdateAppliance('window', { ...wall.window, width: parseInt(e.target.value) || 30 })}
                  className="h-8 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">H (in)</Label>
                <Input
                  type="number"
                  value={wall.window.height}
                  onChange={(e) => onUpdateAppliance('window', { ...wall.window, height: parseInt(e.target.value) || 40 })}
                  className="h-8 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">From</Label>
                <Select 
                  value={wall.window.fromWall} 
                  onValueChange={(v) => onUpdateAppliance('window', { ...wall.window, fromWall: v as 'left' | 'right' })}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="left">Left</SelectItem>
                    <SelectItem value="right">Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">Dist</Label>
                <Input
                  value={wall.window.distance}
                  onChange={(e) => onUpdateAppliance('window', { ...wall.window, distance: e.target.value })}
                  placeholder="c"
                  className="h-8 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Sink Section */}
        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">3</div>
              <span className="text-sm font-medium text-slate-700">Sink & Dishwasher</span>
            </div>
            <Switch
              checked={wall.sink.enabled}
              onCheckedChange={(checked) => onUpdateAppliance('sink', { ...wall.sink, enabled: checked })}
            />
          </div>
          {wall.sink.enabled && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-600">From</Label>
                  <Select 
                    value={wall.sink.fromWall} 
                    onValueChange={(v) => onUpdateAppliance('sink', { ...wall.sink, fromWall: v as 'left' | 'right' })}
                  >
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">Left</SelectItem>
                      <SelectItem value="right">Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-600">Pos</Label>
                  <Input
                    value={wall.sink.position}
                    onChange={(e) => onUpdateAppliance('sink', { ...wall.sink, position: e.target.value })}
                    placeholder="c or w or number"
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-600">W (in)</Label>
                  <Input
                    type="number"
                    value={wall.sink.width}
                    onChange={(e) => onUpdateAppliance('sink', { ...wall.sink, width: parseInt(e.target.value) || 33 })}
                    className="h-8 text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={wall.dishwasher.enabled}
                  onCheckedChange={(checked) => onUpdateAppliance('dishwasher', { ...wall.dishwasher, enabled: checked })}
                  className="scale-90"
                />
                <span className="text-xs text-slate-600">Dishwasher</span>
                {wall.dishwasher.enabled && (
                  <Select 
                    value={wall.dishwasher.position} 
                    onValueChange={(v) => onUpdateAppliance('dishwasher', { ...wall.dishwasher, position: v as 'left' | 'right' })}
                  >
                    <SelectTrigger className="h-7 text-xs w-24 ml-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">Left of Sink</SelectItem>
                      <SelectItem value="right">Right of Sink</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Stove Section */}
        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">4</div>
              <span className="text-sm font-medium text-slate-700">Stove</span>
            </div>
            <Switch
              checked={wall.stove.enabled}
              onCheckedChange={(checked) => onUpdateAppliance('stove', { ...wall.stove, enabled: checked })}
            />
          </div>
          {wall.stove.enabled && (
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">From</Label>
                <Select 
                  value={wall.stove.fromWall} 
                  onValueChange={(v) => onUpdateAppliance('stove', { ...wall.stove, fromWall: v as 'left' | 'right' })}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="left">Left</SelectItem>
                    <SelectItem value="right">Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">Pos</Label>
                <Input
                  value={wall.stove.position}
                  onChange={(e) => onUpdateAppliance('stove', { ...wall.stove, position: e.target.value })}
                  placeholder="c"
                  className="h-8 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">W (in)</Label>
                <Input
                  type="number"
                  value={wall.stove.width}
                  onChange={(e) => onUpdateAppliance('stove', { ...wall.stove, width: parseInt(e.target.value) || 30 })}
                  className="h-8 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Fridge Section */}
        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-cyan-100 text-cyan-600 flex items-center justify-center">
                <Refrigerator className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-slate-700">Fridge</span>
            </div>
            <Switch
              checked={wall.fridge.enabled}
              onCheckedChange={(checked) => onUpdateAppliance('fridge', { ...wall.fridge, enabled: checked })}
            />
          </div>
          {wall.fridge.enabled && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">From</Label>
                <Select 
                  value={wall.fridge.fromWall} 
                  onValueChange={(v) => onUpdateAppliance('fridge', { ...wall.fridge, fromWall: v as 'left' | 'right' })}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="left">Left</SelectItem>
                    <SelectItem value="right">Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">Pos</Label>
                <Input
                  value={wall.fridge.position}
                  onChange={(e) => onUpdateAppliance('fridge', { ...wall.fridge, position: e.target.value })}
                  placeholder="c"
                  className="h-8 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">W (in)</Label>
                <Input
                  type="number"
                  value={wall.fridge.width}
                  onChange={(e) => onUpdateAppliance('fridge', { ...wall.fridge, width: parseInt(e.target.value) || 36 })}
                  className="h-8 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-600">H (in)</Label>
                <Input
                  type="number"
                  value={wall.fridge.height}
                  onChange={(e) => onUpdateAppliance('fridge', { ...wall.fridge, height: parseInt(e.target.value) || 72 })}
                  className="h-8 text-sm"
                />
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
