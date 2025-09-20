'use client';

import { useState, useEffect } from 'react';
import type { AppState, UserInfo, Assessment, LearningPath } from '@/lib/types';
import { useLocalStorage } from '@/hooks/use-local-storage';
import UserInfoForm from '@/components/user-info-form';
import KnowledgeAssessment from '@/components/knowledge-assessment';
import AssessmentResults from '@/components/assessment-results';
import LearningPathComponent from '@/components/learning-path';
import { Button } from '@/components/ui/button';

const initialAppState: AppState = {
  stage: 'userInfo',
};

export default function Home() {
  const [appState, setAppState] = useLocalStorage<AppState>('brightpath-state', initialAppState);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleUserInfoSubmit = (userInfo: UserInfo, assessment: Assessment) => {
    setAppState({
      stage: 'assessment',
      userInfo,
      assessment,
    });
  };

  const handleAssessmentComplete = (assessment: Assessment) => {
    setAppState((prev) => ({
      ...prev,
      stage: 'results',
      assessment,
    }));
  };

  const handleResultsContinue = (learningPath: LearningPath) => {
    setAppState((prev) => ({
      ...prev,
      stage: 'learningPath',
      learningPath,
    }));
  };
  
  const restart = () => {
    setAppState(initialAppState);
  }

  if (!isClient) {
    return null; // or a loading skeleton
  }

  const renderStage = () => {
    switch (appState.stage) {
      case 'userInfo':
        return <UserInfoForm onSubmitted={handleUserInfoSubmit} />;
      case 'assessment':
        if (appState.assessment) {
          return <KnowledgeAssessment assessment={appState.assessment} onCompleted={handleAssessmentComplete} />;
        }
        return <p>Error: Assessment data not found.</p>;
      case 'results':
        if (appState.assessment?.results && appState.userInfo && appState.assessment.userAnswers) {
          return <AssessmentResults 
                    results={appState.assessment.results} 
                    userInfo={appState.userInfo} 
                    userAnswers={appState.assessment.userAnswers}
                    onContinue={handleResultsContinue} 
                  />;
        }
        return <p>Error: Assessment results not found.</p>;
      case 'learningPath':
        if (appState.learningPath) {
          return <LearningPathComponent learningPath={appState.learningPath} onRestart={restart} />;
        }
        return <p>Error: Learning path not found.</p>;
      default:
        return <UserInfoForm onSubmitted={handleUserInfoSubmit} />;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {renderStage()}
    </div>
  );
}
