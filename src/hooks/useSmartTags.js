import { useEffect, useRef, useState } from 'react';
import * as mobilenet from '@tensorflow-models/mobilenet';
import '@tensorflow/tfjs';

export function useSmartTags() {
  const modelRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const model = await mobilenet.load({ version: 2, alpha: 1.0 });
        if (!cancelled) {
          modelRef.current = model;
          setIsReady(true);
        }
      } catch (e) {
        if (!cancelled) setError(e);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const classify = async (imgEl, topK = 3) => {
    if (!modelRef.current) return [];
    try {
      const preds = await modelRef.current.classify(imgEl, topK);
      return preds;
    } catch (e) {
      setError(e);
      return [];
    }
  };

  return { isReady, error, classify };
}


