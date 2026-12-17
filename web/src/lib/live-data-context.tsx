"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { fetchLiveBundle, type LiveBundle } from "@/lib/live-bundle";

interface LiveDataState {
  bundle: LiveBundle;
  /** true＝作品清單（works）至少成功從 Supabase 讀到過一次——用來判斷「找不到這支作品」是因為還沒確認過即時資料（可能是剛發布、先顯示骨架載入），還是已經確認過、真的不存在／已下架。一旦成功過一次就不會變回 false。 */
  isLive: boolean;
  isRefreshing: boolean;
  /** 最近一次即時讀取若有任何資料表失敗，列在這裡（成功的其他資料表不受影響，畫面會維持原本顯示的內容，不會被清空）。 */
  failedTables: string[];
  refresh: () => void;
}

const LiveDataContext = createContext<LiveDataState | null>(null);

const REFRESH_COOLDOWN_MS = 15000;

/**
 * 整個前台共用同一份「即時資料」：進入網站時先用建置當下（或本機示範資料）的
 * seed 立刻畫面，確保不會開天窗；掛載後立刻向 Supabase 要一次最新資料整批換掉，
 * 之後每次切回分頁（重新整理／從背景分頁切回來）都會再要一次——符合「後台發布後，
 * 訪客重新整理或再次進入網站即可看到最新內容」的需求。
 *
 * 這一輪的安全規則（見 live-bundle.ts 註解）：只有在 Supabase 根本沒設定時才會
 * 一直停留在本機示範資料；一旦有設定，每張表分別以「這張表這次成功讀到的內容」
 * 為準整批替換，絕對不會因為某次讀取失敗就偷偷換回本機示範資料、讓已下架的作品
 * 復活——但也不會反過來，因為「某幾張表這次剛好讀取失敗」就把畫面上其他已經
 * 顯示的內容清空：失敗的表格維持原本顯示的內容不變（見 fetchLiveBundle 的
 * patch／failedTables 設計），直到下次重新整理成功為止。
 */
export function LiveDataProvider({ seed, children }: { seed: LiveBundle; children: React.ReactNode }) {
  const [bundle, setBundle] = useState<LiveBundle>(seed);
  const [isLive, setIsLive] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [failedTables, setFailedTables] = useState<string[]>([]);
  const lastFetchAt = useRef(0);
  const inFlight = useRef(false);

  const run = useCallback(async () => {
    if (!isSupabaseConfigured() || inFlight.current) return;
    inFlight.current = true;
    lastFetchAt.current = Date.now();
    setIsRefreshing(true);
    try {
      const { patch, failedTables: failed } = await fetchLiveBundle();
      setBundle((prev) => ({ ...prev, ...patch }));
      if (patch.works !== undefined) setIsLive(true);
      setFailedTables(failed);
    } finally {
      setIsRefreshing(false);
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    run();
    function onVisible() {
      if (document.visibilityState === "visible" && Date.now() - lastFetchAt.current > REFRESH_COOLDOWN_MS) {
        run();
      }
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [run]);

  return (
    <LiveDataContext.Provider value={{ bundle, isLive, isRefreshing, failedTables, refresh: run }}>
      {children}
    </LiveDataContext.Provider>
  );
}

export function useLiveData(): LiveDataState {
  const ctx = useContext(LiveDataContext);
  if (!ctx) throw new Error("useLiveData() 必須在 <LiveDataProvider> 裡面使用");
  return ctx;
}
