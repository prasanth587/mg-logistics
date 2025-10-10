import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Separator } from "./ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import {
  Settings as SettingsIcon,
  Palette,
  Moon,
  Sun,
  Monitor,
  Eye,
  RefreshCw,
  Save,
  Trash2,
  Info,
  CheckCircle,
  Layout,
  Sparkles,
  Image,
  Zap,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface DesignSettings {
  theme: 'light' | 'dark' | 'system';
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  borderRadius: number;
  glassmorphism: boolean;
  neonGlow: boolean;
  auroraEffects: boolean;
  animationsEnabled: boolean;
  particleEffects: boolean;
  compactMode: boolean;
  sidebarStyle: 'facenote' | 'minimal' | 'classic';
  headerStyle: 'gradient' | 'solid' | 'transparent';
  cardStyle: 'default' | 'bordered' | 'shadowed' | 'glass';
}

const defaultSettings: DesignSettings = {
  theme: 'system',
  primaryColor: '#3b82f6',
  secondaryColor: '#8b5cf6',
  accentColor: '#ec4899',
  borderRadius: 8,
  glassmorphism: true,
  neonGlow: true,
  auroraEffects: true,
  animationsEnabled: true,
  particleEffects: true,
  compactMode: false,
  sidebarStyle: 'facenote',
  headerStyle: 'gradient',
  cardStyle: 'glass',
};

const colorPresets = [
  { name: 'Ocean Blue', primary: '#3b82f6', secondary: '#8b5cf6', accent: '#ec4899' },
  { name: 'Forest Green', primary: '#10b981', secondary: '#059669', accent: '#06d6a0' },
  { name: 'Sunset Orange', primary: '#f59e0b', secondary: '#d97706', accent: '#dc2626' },
  { name: 'Purple Dream', primary: '#8b5cf6', secondary: '#a855f7', accent: '#ec4899' },
  { name: 'Crimson Red', primary: '#dc2626', secondary: '#ef4444', accent: '#f97316' },
  { name: 'Emerald Mint', primary: '#059669', secondary: '#10b981', accent: '#06d6a0' },
];

interface SettingsProps {
  user?: {
    email: string;
    name: string;
    role: string;
  } | null;
}

export function Settings({ user }: SettingsProps) {
  const [settings, setSettings] = useState<DesignSettings>(defaultSettings);
  const [previewMode, setPreviewMode] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Load settings from localStorage on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('mg-logistics-design-settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
      } catch (error) {
        console.error('Error loading settings:', error);
        toast.error('Failed to load saved settings');
      }
    }
  }, []);

  // Apply design changes to CSS variables
  const applyDesignChanges = (newSettings: DesignSettings) => {
    const root = document.documentElement;
    
    // Apply color scheme
    root.style.setProperty('--color-primary', newSettings.primaryColor);
    root.style.setProperty('--color-secondary', newSettings.secondaryColor);
    root.style.setProperty('--color-accent', newSettings.accentColor);
    
    // Apply border radius
    root.style.setProperty('--radius', `${newSettings.borderRadius}px`);
    
    // Toggle body classes for effects
    document.body.classList.toggle('glassmorphism-enabled', newSettings.glassmorphism);
    document.body.classList.toggle('neon-glow-enabled', newSettings.neonGlow);
    document.body.classList.toggle('aurora-enabled', newSettings.auroraEffects);
    document.body.classList.toggle('animations-disabled', !newSettings.animationsEnabled);
    document.body.classList.toggle('particles-enabled', newSettings.particleEffects);
    document.body.classList.toggle('compact-mode', newSettings.compactMode);
    
    // Apply theme
    if (newSettings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (newSettings.theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      // System preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', prefersDark);
    }
  };

  const handleSettingChange = (key: keyof DesignSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    setHasUnsavedChanges(true);
    
    // Apply changes immediately in preview mode
    if (previewMode) {
      applyDesignChanges(newSettings);
    }
  };

  const saveSettings = () => {
    try {
      localStorage.setItem('mg-logistics-design-settings', JSON.stringify(settings));
      applyDesignChanges(settings);
      setHasUnsavedChanges(false);
      toast.success('Design settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    }
  };

  const resetToDefaults = () => {
    setSettings(defaultSettings);
    applyDesignChanges(defaultSettings);
    setHasUnsavedChanges(true);
    toast.success('Settings reset to defaults');
  };



  const applyColorPreset = (preset: typeof colorPresets[0]) => {
    handleSettingChange('primaryColor', preset.primary);
    handleSettingChange('secondaryColor', preset.secondary);
    handleSettingChange('accentColor', preset.accent);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Design Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Customize the appearance and behavior of your MG Logistics application
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="preview-mode"
            checked={previewMode}
            onCheckedChange={setPreviewMode}
          />
          <Label htmlFor="preview-mode" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Live Preview
          </Label>
        </div>
        
        <Separator orientation="vertical" className="h-6" />
        
        <Button
          onClick={saveSettings}
          disabled={!hasUnsavedChanges}
          className="flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
        

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Reset
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset to Defaults</AlertDialogTitle>
              <AlertDialogDescription>
                This will reset all design settings to their default values. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={resetToDefaults}>
                Reset Settings
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {hasUnsavedChanges && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center gap-3">
          <Info className="h-5 w-5 text-yellow-600" />
          <div>
            <p className="text-sm font-medium text-yellow-800">
              You have unsaved changes
            </p>
            <p className="text-sm text-yellow-700">
              Click "Save Changes" to apply your settings permanently.
            </p>
          </div>
        </div>
      )}

      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="layout" className="flex items-center gap-2">
            <Layout className="h-4 w-4" />
            Layout
          </TabsTrigger>
          <TabsTrigger value="effects" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Effects
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Color Theme
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label className="text-base font-medium">Theme Mode</Label>
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    {[
                      { value: 'light', label: 'Light', icon: Sun },
                      { value: 'dark', label: 'Dark', icon: Moon },
                      { value: 'system', label: 'System', icon: Monitor },
                    ].map(({ value, label, icon: Icon }) => (
                      <Button
                        key={value}
                        variant={settings.theme === value ? 'default' : 'outline'}
                        onClick={() => handleSettingChange('theme', value)}
                        className="flex items-center gap-2 h-12"
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label className="text-base font-medium">Color Presets</Label>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {colorPresets.map((preset) => (
                      <Button
                        key={preset.name}
                        variant="outline"
                        onClick={() => applyColorPreset(preset)}
                        className="h-16 flex flex-col items-center gap-2"
                      >
                        <div className="flex gap-1">
                          <div 
                            className="w-4 h-4 rounded-full border border-gray-300"
                            style={{ backgroundColor: preset.primary }}
                          />
                          <div 
                            className="w-4 h-4 rounded-full border border-gray-300"
                            style={{ backgroundColor: preset.secondary }}
                          />
                          <div 
                            className="w-4 h-4 rounded-full border border-gray-300"
                            style={{ backgroundColor: preset.accent }}
                          />
                        </div>
                        <span className="text-sm">{preset.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="primary-color">Primary Color</Label>
                    <div className="flex gap-2">
                      <Input
                        id="primary-color"
                        type="color"
                        value={settings.primaryColor}
                        onChange={(e) => handleSettingChange('primaryColor', e.target.value)}
                        className="w-16 h-10 p-1 border rounded"
                      />
                      <Input
                        type="text"
                        value={settings.primaryColor}
                        onChange={(e) => handleSettingChange('primaryColor', e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="secondary-color">Secondary Color</Label>
                    <div className="flex gap-2">
                      <Input
                        id="secondary-color"
                        type="color"
                        value={settings.secondaryColor}
                        onChange={(e) => handleSettingChange('secondaryColor', e.target.value)}
                        className="w-16 h-10 p-1 border rounded"
                      />
                      <Input
                        type="text"
                        value={settings.secondaryColor}
                        onChange={(e) => handleSettingChange('secondaryColor', e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accent-color">Accent Color</Label>
                    <div className="flex gap-2">
                      <Input
                        id="accent-color"
                        type="color"
                        value={settings.accentColor}
                        onChange={(e) => handleSettingChange('accentColor', e.target.value)}
                        className="w-16 h-10 p-1 border rounded"
                      />
                      <Input
                        type="text"
                        value={settings.accentColor}
                        onChange={(e) => handleSettingChange('accentColor', e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="layout" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layout className="h-5 w-5" />
                Layout & Components
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Sidebar Style</Label>
                  <Select
                    value={settings.sidebarStyle}
                    onValueChange={(value) => handleSettingChange('sidebarStyle', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="facenote">Facenote (Modern)</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="classic">Classic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Header Style</Label>
                  <Select
                    value={settings.headerStyle}
                    onValueChange={(value) => handleSettingChange('headerStyle', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gradient">Gradient</SelectItem>
                      <SelectItem value="solid">Solid</SelectItem>
                      <SelectItem value="transparent">Transparent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Card Style</Label>
                  <Select
                    value={settings.cardStyle}
                    onValueChange={(value) => handleSettingChange('cardStyle', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="bordered">Bordered</SelectItem>
                      <SelectItem value="shadowed">Shadowed</SelectItem>
                      <SelectItem value="glass">Glass Morphism</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="border-radius">Border Radius: {settings.borderRadius}px</Label>
                  <Input
                    id="border-radius"
                    type="range"
                    min="0"
                    max="20"
                    value={settings.borderRadius}
                    onChange={(e) => handleSettingChange('borderRadius', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="compact-mode" className="text-base font-medium">
                      Compact Mode
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Reduce padding and spacing for a denser layout
                    </p>
                  </div>
                  <Switch
                    id="compact-mode"
                    checked={settings.compactMode}
                    onCheckedChange={(checked) => handleSettingChange('compactMode', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="effects" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Visual Effects
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-6">
                {[
                  {
                    key: 'glassmorphism',
                    label: 'Glass Morphism',
                    description: 'Semi-transparent glass-like background effects',
                    icon: Image,
                  },
                  {
                    key: 'neonGlow',
                    label: 'Neon Glow Effects',
                    description: 'Subtle glowing borders and shadows',
                    icon: Zap,
                  },
                  {
                    key: 'auroraEffects',
                    label: 'Aurora Animations',
                    description: 'Dynamic gradient background animations',
                    icon: Sparkles,
                  },
                  {
                    key: 'animationsEnabled',
                    label: 'Animations',
                    description: 'Enable smooth transitions and micro-interactions',
                    icon: RefreshCw,
                  },
                  {
                    key: 'particleEffects',
                    label: 'Particle Effects',
                    description: 'Subtle background particle animations',
                    icon: Sparkles,
                  },
                ].map(({ key, label, description, icon: Icon }) => (
                  <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 text-primary" />
                      <div>
                        <Label className="text-base font-medium">{label}</Label>
                        <p className="text-sm text-muted-foreground">{description}</p>
                      </div>
                    </div>
                    <Switch
                      checked={settings[key as keyof DesignSettings] as boolean}
                      onCheckedChange={(checked) => handleSettingChange(key as keyof DesignSettings, checked)}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>




      </Tabs>
    </div>
  );
}