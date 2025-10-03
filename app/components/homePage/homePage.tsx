"use client";

import { FC } from "react";
import { useMicrophoneContext } from "../microphone/microphoneContextProvider";
import { AudioVisualizer } from "../audioVisualizer/audioVisualizer";
import { useAudioTranscriptionHandler } from "../transcription/useAudioTranscriptionHandler";
import { useConnectToDeepgramOnMicrophoneReady } from "../transcription/useConnectToDeepgramOnMicrophoneReady";
import { useKeepConnectionLive } from "../transcription/useKeepConnectionAlive";
import { useOnMount } from "../hooks/useOnMount";
import FileUpload from "../fileUpload/FileUpload";
import Chatbot from "../chatbot/Chatbot";

export const HomePage: FC = () => {
  const { setupMicrophone } = useMicrophoneContext();

  useOnMount(setupMicrophone);

  useConnectToDeepgramOnMicrophoneReady();
  useKeepConnectionLive();

  const { caption } = useAudioTranscriptionHandler();

  return (
    <>
      <div className="flex h-full antialiased">
        <Chatbot />
        <div className="flex flex-row h-full w-full overflow-x-hidden">
          <div className="flex flex-col flex-auto h-full">
            {/* height 100% minus 8rem */}

            {/* <AudioVisualizer />
             */}
            <div className="absolute bottom-[8rem]  inset-x-0 max-w-4xl mx-auto text-center">
              {caption && <span className="bg-black/70 p-8">{caption}</span>}
              <FileUpload />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
