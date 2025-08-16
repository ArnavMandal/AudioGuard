"use client";

import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";
import ColorScale from "~/components/ColorScale";
import FeatureMap from "~/components/FeatureMap";
import { Wavefont } from "next/font/google";
import Waveform from "~/components/Waveform";

interface Prediction {
  class: string;
  confidence: number;

}

interface LayerData {
  shape: number[];
  values: number[][]; // width and height
}

// eslint-disable-next-line @typescript-eslint/consistent-indexed-object-style
interface VisualizationData {
  [layerName: string]: LayerData;
}

interface WaveformData {
  values: number[];
  sample_rate: number;
  duration: number;

}

interface ApiResponse {
  predictions: Prediction[];
  visualization: VisualizationData;
  input_spectrogram: LayerData;
  waveform: WaveformData
}
const ESC50_EMOJI_MAP: Record<string, string> = {
  dog: "🐕",
  rain: "🌧️",
  crying_baby: "👶",
  door_wood_knock: "🚪",
  helicopter: "🚁",
  rooster: "🐓",
  sea_waves: "🌊",
  sneezing: "🤧",
  mouse_click: "🖱️",
  chainsaw: "🪚",
  pig: "🐷",
  crackling_fire: "🔥",
  clapping: "👏",
  keyboard_typing: "⌨️",
  siren: "🚨",
  cow: "🐄",
  crickets: "🦗",
  breathing: "💨",
  door_wood_creaks: "🚪",
  car_horn: "📯",
  frog: "🐸",
  chirping_birds: "🐦",
  coughing: "😷",
  can_opening: "🥫",
  engine: "🚗",
  cat: "🐱",
  water_drops: "💧",
  footsteps: "👣",
  washing_machine: "🧺",
  train: "🚂",
  hen: "🐔",
  wind: "💨",
  laughing: "😂",
  vacuum_cleaner: "🧹",
  church_bells: "🔔",
  insects: "🦟",
  pouring_water: "🚰",
  brushing_teeth: "🪥",
  clock_alarm: "⏰",
  airplane: "✈️",
  sheep: "🐑",
  toilet_flush: "🚽",
  snoring: "😴",
  clock_tick: "⏱️",
  fireworks: "🎆",
  crow: "🐦‍⬛",
  thunderstorm: "⛈️",
  drinking_sipping: "🥤",
  glass_breaking: "🔨",
  hand_saw: "🪚",
};

const getEmojiForClass = (className: string): string => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/prefer-nullish-coalescing
  return ESC50_EMOJI_MAP[className] || "🔈";
}
function splitLayers(visualization: VisualizationData) {
  const main: [string, LayerData][] = []
  const internals: Record<string, [string, LayerData][]> = {};

  for (const [name, data] of Object.entries(visualization)) {
    if (!name.includes(".")) {
      main.push([name, data])
    } else {
      const [parent] = name.split(".")
      if (parent === undefined) continue;

      // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
      if (!internals[parent]) internals[parent] = [];
      internals[parent].push([name, data])

    }
  }
  return { main, internals }
}

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [fileName, setFileName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [vizData, setVizData] = useState<ApiResponse | null>(null)

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return
    
    setFileName(file.name)
    setIsLoading(true)
    setError(null)
    setVizData(null)
    // first the reader reads the file as arr buffer which is raw binary data, which is converted
    // to base64 string using btoa and we preproccess by making an array of all bytes of raw data
    // and we loop through it and convert it into a string. After btoa converst then we send to backend api
    const reader = new FileReader()
    reader.readAsArrayBuffer(file)
    reader.onload = async () => {
     try {
       const arrayBuffer = reader.result as ArrayBuffer
      const base64String = btoa(new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), ""),);

      const response = await fetch("https://arnavmandal--audio-cnn-inference-audioclassifier-inference.modal.run", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({audio_data: base64String})})
      if (!response.ok) {
        throw new Error(`API ERROR ${response.statusText}`)
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const data: ApiResponse = await response.json()
      setVizData(data)

     } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown Error")
      
     } finally {
      setIsLoading(false)
     }
    }

    reader.onerror = () => {
      setError("Failed to read file")
      setIsLoading(false)
    }

    
  };
  const {main, internals} = vizData ? splitLayers(vizData?.visualization) : {main: [], internals: {}}
  return (
    <main className="min-h-screen bg-stone-50 p-8">
      <div className="mx-auto max-w-[80%]">
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-light tracking-tight text-stone-900">
            CNN Audio Visualizer
          </h1>
          <p className="mb-8 text-mb text-stone-600"> Upload a WAV file to see the model predictions and feature maps</p>

          <div className="flex flex-col items-center">
          <div className="relative inline-block">
          <input type="file" accept=".wav" id="file-upload" disabled={isLoading} onChange={handleFileChange} className="absolute inset-0 w-full cursor-pointer opacity-0" />
          <Button disabled={isLoading} className="border-stone-300" variant="outline" size="lg">
            {isLoading ? "Analysing... " : "Choose File"}
          </Button>
          </div>
          {fileName && (<Badge variant="secondary" className="mt-4 bg-stone-200 text-stone-700">{fileName}</Badge>)}
          
          </div>
        </div>
        {error && (<Card className="mb-8 border-red-200 bg-red-50"><CardContent><p className="text-red-600">Error: {error}</p></CardContent></Card>)}

        {vizData && (<div className="space-y-8"><Card>
          <CardHeader>Top Predictions</CardHeader>
          <CardContent><div className="space-y-3">{vizData.predictions.slice(0, 3).map((pred, i) => (<div key={pred.class} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-md font-medium text-stone-700">
              {getEmojiForClass(pred.class)}{" "}<span>{pred.class.replaceAll("_", " ")}</span>
              </div>
              <Badge variant={i === 0 ? "default": "secondary"}>{(pred.confidence * 100).toFixed(1)}%</Badge>
              </div>
              <Progress value={pred.confidence * 100} className="h-2" />
          </div>
        ))}
        </div>
        </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="text-stone-900"><CardTitle className="text-stone-900">Input Spectrogram</CardTitle></CardHeader>
            <CardContent>
              {/* Feature Map */}
              <FeatureMap data={vizData.input_spectrogram.values} title={`${vizData.input_spectrogram.shape.join(" x ")}`}/>
              {/* Color Scale */}
              <div className="mt-5 flex justify-end">
              <ColorScale width={200} height={16} min={-1} max={1}/>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-stone-900">Audio Waveform</CardTitle></CardHeader>
            <CardContent>
              <Waveform data={vizData.waveform.values} title={`${vizData.waveform.duration.toFixed(2)}s * ${vizData.waveform.sample_rate}Hz`}/>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-stone-900">Convolutional Layer Outputs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-6">
            {main.map(([mainName, mainData]) => (
              <div key={mainName} className="space-y-4"><h4 className="mb-2 font-medium text-stone-700">{mainName}</h4>
              <FeatureMap data={mainData.values} title={`${mainData.shape.join(" x ")}`}/>
              
              {internals[mainName] &&  (
                <div className="h-80 overflow-y-auto rounded border border-stone-200 bg-stone-50 p-2">
                  <div className="space-y-2">
                    {internals[mainName].sort(([a], [b]) => a.localeCompare(b))
                    .map(([layerName, layerData]) => (<FeatureMap key={layerName} data={layerData.values} title={layerName.replace(`${mainName}`, "")}/>))}
                  </div>
                </div>
              )}
              </div>
            ))}
            </div>
          </CardContent>
        </Card>
        </div>
      )}
      </div>
    </main>
  );
}
