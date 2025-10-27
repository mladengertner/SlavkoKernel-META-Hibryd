
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Message, Role } from '../types';
import { UserIcon, AssistantIcon } from './Icons';
import { FileViewer } from './Project/FileViewer';
import { CLIDeployView } from './CLIDeployTerminal';
import { ReplayControls } from './Replay/ReplayControls';
import { OverallProgressBar } from './ProgressBar/StreamingProgressBar';
import { SessionScoreData } from '../hooks/useFileViewerTelemetry';
import { GenerationPhase } from '../types/orchestration';
import { ProgressiveBlur } from './Visualization/ProgressiveBlur';
import { TokenHeatmap3D } from './Visualization/TokenHeatmap3D';
import { FlowGraph3D } from './Visualization/FlowGraph3D';
import { useVisualization } from '../hooks/useVisualization';
import { TypingIndicator } from './TypingIndicator';


interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

interface AssistantMessageProps {
  message: Message;
  isLastMessage: boolean;
  isLoading: boolean;
}

const AssistantMessage: React.FC<AssistantMessageProps> = ({ message, isLastMessage, isLoading }) => {
  const [replayedContent, setReplayedContent] = useState<string | null>(null);
  const { visualizationState, updateConfig } = useVisualization(message.orchestration?.snapshots || [], message.orchestration?.files || []);
  const { config: visConfig, heatmapData, flowGraphNodes, flowGraphEdges } = visualizationState;

  const currentContent = replayedContent !== null ? replayedContent : message.content;

  const handleResetReplay = useCallback(() => {
    setReplayedContent(null);
  }, []);

  const orchestration = message.orchestration;
  const showReplayControls = orchestration && orchestration.snapshots.length > 1;
  const showCliDeployView = orchestration && orchestration.cliSteps.length > 0;
  const showFileViewer = orchestration && orchestration.files.length > 0;
  const isCompletedOrError = orchestration?.currentPhase === GenerationPhase.COMPLETED || orchestration?.currentPhase === GenerationPhase.ERROR;
  const showOverallProgressBar = orchestration && !isCompletedOrError && isLastMessage;
  const showTypingIndicator = isLastMessage && isLoading && !currentContent.trim();
  const showStreamingCursor = isLastMessage && isLoading && !!currentContent.trim();


  return (
    <div className="bg-transparent p-4">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <AssistantIcon />
        </div>
        <div className={`flex-1 text-text ${message.isError ? 'text-danger' : ''}`}>
          <div className="prose prose-invert max-w-none prose-p:text-text prose-strong:text-text">
            {showOverallProgressBar && (
              <div className="mb-4">
                <OverallProgressBar progress={{
                  current: orchestration.phaseProgress?.current || 0,
                  total: orchestration.phaseProgress?.total || 1,
                  percentage: orchestration.progress,
                  phase: orchestration.currentPhase.toLowerCase() as any,
                }} />
              </div>
            )}

            {showTypingIndicator && <TypingIndicator />}
            
            {showReplayControls && isLastMessage && (
              <ReplayControls
                snapshots={orchestration!.snapshots}
                onSnapshotSelect={setReplayedContent}
                onReset={handleResetReplay}
              />
            )}

            {showCliDeployView && (
              <div className="my-4">
                <CLIDeployView orchestration={orchestration} isReplay={replayedContent !== null} />
              </div>
            )}

            {orchestration && (
              <div className="flex flex-col gap-4 my-4">
                  {/* Visualization controls can be added back if needed */}
              </div>
            )}
            
            {currentContent && (
              <div className="whitespace-pre-wrap">
                {currentContent}
                {showStreamingCursor && <span className="inline-block w-2 h-4 bg-primary animate-pulse-fast ml-1 align-bottom" />}
              </div>
            )}
          </div>

          {showFileViewer && (
            <FileViewer files={orchestration!.files} />
          )}
        </div>
      </div>
    </div>
  );
};

export const MessageList: React.FC<MessageListProps> = ({ messages, isLoading }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
      const timer = setTimeout(scrollToBottom, 200);
      return () => clearTimeout(timer);
  }, [messages, messages[messages.length - 1]?.content, isLoading]);
  
  return (
    <div className="flex-grow overflow-y-auto p-4 space-y-4">
      {messages.map((msg, index) => (
         msg.role === Role.USER ? (
            <div key={index} className="flex items-start space-x-4 justify-end">
                <div className="flex-1 text-right bg-primary/20 p-3 rounded-lg max-w-xl">
                    <p className="whitespace-pre-wrap text-text">{msg.content}</p>
                </div>
                 <div className="flex-shrink-0">
                    <UserIcon />
                </div>
            </div>
         ) : (
            <AssistantMessage 
              key={index} 
              message={msg} 
              isLastMessage={index === messages.length - 1} 
              isLoading={isLoading}
            />
         )
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};
