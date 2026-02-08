import React, { useEffect, useMemo, useState } from "react";

const LS_KEY = "mbti_invest_mvp_v1";
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

const QUIZ = [
  { id: "q1", pair: "EI", a: { pick: "E", text: "投資の話は人と共有したい。情報も会話から拾う方だ" }, b: { pick: "I", text: "投資は静かに進めたい。情報は一人で読み込む方だ" } },
  { id: "q2", pair: "EI", a: { pick: "E", text: "相場が動くとテンションが上がり、行動量も増える" }, b: { pick: "I", text: "相場が動くほど、観察に回って落ち着いて判断したい" } },
  { id: "q3", pair: "SN", a: { pick: "S", text: "数字や実績（過去データ、財務、確率）を重視したい" }, b: { pick: "N", text: "大きな流れ（未来像、テーマ、構造変化）を重視したい" } },
  { id: "q4", pair: "SN", a: { pick: "S", text: "シンプルなルールを守る方が向いている" }, b: { pick: "N", text: "仮説を立てて、柔軟にアップデートする方が向いている" } },
  { id: "q5", pair: "SN", a: { pick: "S", text: "「何を買うか」より「どう積み立てるか」に安心する" }, b: { pick: "N", text: "「次の勝ち筋は何か」を考えるとワクワクする" } },
  { id: "q6", pair: "TF", a: { pick: "T", text: "損失はデータで受け止めたい。感情より仕組みで対応する" }, b: { pick: "F", text: "損失は気持ちが揺れる。納得感（倫理・共感）も大事" } },
  { id: "q7", pair: "TF", a: { pick: "T", text: "相場はゲーム。優位性があるかが全て" }, b: { pick: "F", text: "相場は人生。自分の価値観に合うかも大事" } },
  { id: "q8", pair: "TF", a: { pick: "T", text: "他人の意見より、自分の検証を優先する" }, b: { pick: "F", text: "大切な人の安心や周囲の空気も加味して判断する" } },
  { id: "q9", pair: "JP", a: { pick: "J", text: "投資ルールは先に固めて、例外を作りたくない" }, b: { pick: "P", text: "投資ルールは目安。状況で変えていきたい" } },
  { id: "q10", pair: "JP", a: { pick: "J", text: "毎月の入金・リバランスなど、運用は定期で回したい" }, b: { pick: "P", text: "良さげなタイミングでまとめて動く方がストレスが少ない" } },
  { id: "q11", pair: "JP", a: { pick: "J", text: "完璧じゃなくても計画があると安心する" }, b: { pick: "P", text: "計画より、選択肢を残しておく方が安心する" } },
  { id: "q12", pair: "JP", a: { pick: "J", text: "勝ち筋が見えたら、決めて継続したい" }, b: { pick: "P", text: "勝ち筋が見えたら、まず試してから最適化したい" } },
];

const TYPE_ORDER = ["INTJ","INTP","ENTJ","ENTP","INFJ","INFP","ENFJ","ENFP","ISTJ","ISFJ","ESTJ","ESFJ","ISTP","ISFP","ESTP","ESFP"];

const PORTFOLIO = {
  conservative: { title: "守り（ストレス最小）", desc: "まずは継続。値動き耐性を優先。", example: [
    { k: "国内外の分散株式インデックス", v: "広く分散・長期" },
    { k: "債券/現金相当", v: "生活防衛・メンタル安定" },
    { k: "少額のテーマ/趣味枠", v: "熱量の逃がし先" },
  ]},
  standard: { title: "標準（王道バランス）", desc: "積立 + ルール運用。感情に勝つ設計。", example: [
    { k: "分散株式インデックス", v: "コア" },
    { k: "債券/現金相当", v: "リスク調整" },
    { k: "衛星（テーマ/高配当/個別）", v: "上限を決めて運用" },
  ]},
  aggressive: { title: "攻め（学びとリスク許容）", desc: "上限を決めた上で攻める。破滅を避けるガード必須。", example: [
    { k: "分散株式インデックス", v: "基礎体力" },
    { k: "テーマ/個別/オルタナ", v: "ルール付きで挑戦" },
    { k: "現金", v: "暴落時の再投資弾" },
  ]},
};

const PROFILES = {
  INTJ:{name:"設計者",catch:"勝ち筋は、戦略よりも“ルール設計”で決まる",strengths:["長期視点でブレにくい","再現性のある仕組み化が得意","ノイズ耐性が高い"],pitfalls:["最適化しすぎて開始が遅れる","確信すると過信しやすい","撤退判断が遅れる時がある"],triggers:["『自分の仮説が正しい』と感じる瞬間","天才トレーダーの成功談","複雑な戦略への誘惑"],rules:["まずはコアを固定して開始する（後で改善する）","戦略は3つまで。ルールを増やす前に守れるか確認","負け筋を想定して『撤退条件』を先に書く"],portfolioFit:"標準〜攻め。攻め枠は上限を決めて検証ログ必須。"},
  INTP:{name:"分析者",catch:"理解が進むほど、行動が遅れるタイプ",strengths:["仮説検証が得意","バイアスに気づける","学習スピードが速い"],pitfalls:["情報収集で満足しがち","チューニング沼","機会損失"],triggers:["新しい理論/指標","SNSの高度な分析","『まだ分からない』不安"],rules:["投資は『実験』にする（小さく始める）","ルールは“2週間守れたら合格”で採用","検証は時間上限を決める（例：週2時間）"],portfolioFit:"標準。衛星枠は『研究予算』として固定。"},
  ENTJ:{name:"指揮官",catch:"勝ちたい気持ちが強いほど、レバレッジに寄る",strengths:["意思決定が早い","規律を作れる","逆風でも動ける"],pitfalls:["勝ち急ぎ","負けを認めづらい","大きく張りすぎ"],triggers:["ランキング/比較","短期で勝った話","『今しかない』感"],rules:["最大リスクを先に固定（損失上限・投下上限）","勝ち負けより“ルール遵守率”をKPIにする","大きく張る前に必ず分割（3回に分ける）"],portfolioFit:"標準〜攻め。攻めは『上限』が命。"},
  ENTP:{name:"発明家",catch:"アイデアで勝ちに行くが、継続が弱点",strengths:["チャンス発見が得意","柔軟にピボットできる","学びを楽しめる"],pitfalls:["方針がブレる","回転しすぎる","熱が冷めると放置"],triggers:["新テーマ","バズ銘柄","刺激的な相場"],rules:["コア積立は触らない（自動化）","衛星は『月1回だけ変更可』ルール","やることを増やす前に“やらないことリスト”を作る"],portfolioFit:"標準。遊び枠はOK、コアは固定。"},
  INFJ:{name:"信念の設計者",catch:"価値観に沿う投資は強いが、情報疲れしやすい",strengths:["長期の信念を持てる","リスクに慎重","学びを統合できる"],pitfalls:["不安が強いと動けない","他人の言葉で揺れる","完璧主義"],triggers:["破滅系ニュース","倫理観と矛盾する投資","周囲の成功自慢"],rules:["情報摂取は『週2回』など回数制限","価値観に合う“投資憲章”を3行で固定","不安は『生活防衛資金』で鎮める"],portfolioFit:"守り〜標準。安心設計が継続を生む。"},
  INFP:{name:"理想家",catch:"納得できるストーリーがあると強い",strengths:["自分軸で続けられる","学びを深められる","共感型の判断"],pitfalls:["恐怖で売りやすい","勢いで買いやすい","感情で手仕舞い"],triggers:["SNSの煽り","急落","『自分だけ置いていかれる』感"],rules:["売買前に『24時間待つ』","ルールを文章化（感情が揺れた時に読む）","積立額は少しでも良いので“継続最優先”"],portfolioFit:"守り〜標準。感情に勝つ仕組みが必要。"},
  ENFJ:{name:"伴走者",catch:"周囲の影響を受けやすい。だから環境設計が勝ち",strengths:["習慣化が得意","学びを人に伝えられる","継続の仕組みを作れる"],pitfalls:["他人の意見でブレる","善意でリスクを取りがち","比較で焦る"],triggers:["友人の成功","家族の不安","SNSの空気"],rules:["相談相手を固定（2人まで）","目的は『安心』か『増やす』かを先に選ぶ","家計と投資を分ける（感情の混線防止）"],portfolioFit:"標準。ルール共有で継続が強化される。"},
  ENFP:{name:"熱量ドライバー",catch:"勢いは武器。事故らない枠を作れば勝てる",strengths:["継続のモチベが高い","学びを楽しめる","柔軟に修正できる"],pitfalls:["衝動買い","分散しすぎ","飽きて放置"],triggers:["バズ","急騰","『今やらないと』"],rules:["遊び枠を先に作って、衝動はそこへ","コアは自動化（積立・リバランス）","新しい投資は『少額で3か月だけ』"],portfolioFit:"標準〜攻め。遊び枠の設計が生命線。"},
  ISTJ:{name:"堅実管理者",catch:"勝ち方はシンプル。『守る』ほど強い",strengths:["規律が強い","長期積立が得意","損しにくい"],pitfalls:["変化に弱い","暴落で固まりやすい","機会損失"],triggers:["ルール外の出来事","政策変更","未知の投資"],rules:["ルールは少数精鋭（積立・年1リバランス）","暴落時の行動を事前に決める（買い増し/静観）","投資先は『増やさない』を基本にする"],portfolioFit:"守り〜標準。王道が最適解。"},
  ISFJ:{name:"安心設計士",catch:"安心がないと続かない。だから“安全基地”が必要",strengths:["継続が得意","家計管理に強い","堅実"],pitfalls:["不安で売りやすい","他人の心配を背負う","決断が遅れる"],triggers:["破滅系ニュース","身近な出費","家族の声"],rules:["生活防衛資金を最優先で確保","投資は“自動化”して悩む回数を減らす","売却判断は“ルール”で行う（感情でしない）"],portfolioFit:"守り。安心設計で最大化。"},
  ESTJ:{name:"実行マネージャ",catch:"正しい運用を“回し続ける”力が強い",strengths:["実行力","ルール遵守","意思決定が早い"],pitfalls:["硬直化","勝ち急ぎ","他人にも押し付けがち"],triggers:["短期成果への欲","他人の遅さ","上げ相場の万能感"],rules:["年初に方針を決めたら、月次は見ない（ルール化）","『改善は四半期に1回だけ』","負けた時の行動をテンプレ化（記録→原因→修正）"],portfolioFit:"標準。堅実運用で強い。"},
  ESFJ:{name:"安定コミュニケーター",catch:"人の影響を受けるなら、良い環境に置けば勝てる",strengths:["習慣化","継続力","サポートを得やすい"],pitfalls:["流行に左右される","不安に弱い","比較で焦る"],triggers:["友人の話","SNSランキング","暴落ニュース"],rules:["情報源を固定（公式・長期目線のみ）","コアは王道。衛星は上限小さく","不安の時は“何もしない”を選べるようにメモ"],portfolioFit:"守り〜標準。環境次第で伸びる。"},
  ISTP:{name:"実験エンジニア",catch:"最適化が楽しい。でも“事故る実験”は避ける",strengths:["冷静","実験思考","損切り判断が早い"],pitfalls:["飽きやすい","スリルを求める","継続が弱い"],triggers:["ボラが高い相場","短期の勝ち","手数料ゼロの誘惑"],rules:["実験枠を固定（全体の上限を決める）","コアは触らない（自動化）","勝ち負けより『再現性』を記録"],portfolioFit:"標準〜攻め。実験枠の管理が命。"},
  ISFP:{name:"感覚クリエイター",catch:"納得感がないと続かない。だから“選ぶ基準”が必要",strengths:["直感で良い選択をしやすい","ストレスに敏感","無理せず続けられる"],pitfalls:["感情売買","不安で投げる","情報で疲れる"],triggers:["急落","SNS煽り","生活のストレス"],rules:["感情が強い日は売買しない（ルール化）","シンプル運用（積立＋年1回チェック）","自分の安心基準（最低現金・最大下落許容）を決める"],portfolioFit:"守り。安心が継続を作る。"},
  ESTP:{name:"勝負師",catch:"勝負勘は武器。ただし“上限”がないと破滅する",strengths:["行動が速い","チャンスに強い","決断力"],pitfalls:["過剰リスク","損失の取り返し","回転しすぎ"],triggers:["急騰","レバ話","『今だけ』"],rules:["損失上限・投下上限を先に固定","勝負は“回数”ではなく“サイズ”で制御","取り返し売買は禁止。休む日を作る"],portfolioFit:"攻め寄り。ただしコアは必須。"},
  ESFP:{name:"ノリ投資家",catch:"楽しむのはOK。だけど“遊び方”にルールが必要",strengths:["始める力","学びを楽しめる","行動量"],pitfalls:["衝動買い","高値掴み","損切りが遅い"],triggers:["SNS","友達の話","急騰"],rules:["遊び枠を先に設定（ここ以外は触らない）","購入前に“翌日まで待つ”","コアは自動積立で固定"],portfolioFit:"標準。遊び枠で満足できる設計が鍵。"},
};

const DEFAULT_STATE = { step: "home", answers: {}, manualType: "", resultType: "", logs: [] };

function loadState(){
  try{ const raw = localStorage.getItem(LS_KEY); if(!raw) return DEFAULT_STATE; const p=JSON.parse(raw); return { ...DEFAULT_STATE, ...p }; }catch{ return DEFAULT_STATE; }
}
function saveState(state){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch{} }

function computeScores(answers){
  const s = { E:0,I:0,S:0,N:0,T:0,F:0,J:0,P:0 };
  for(const q of QUIZ){ const a = answers[q.id]; if(!a) continue; s[a] = (s[a]||0)+1; }
  return s;
}
function scoreToType(scores){
  const pick = (a,b)=> (scores[a]>=scores[b]?a:b);
  return `${pick("I","E")}${pick("S","N")}${pick("T","F")}${pick("J","P")}`;
}
function pct(a,b){ const t=a+b; if(!t) return 50; return Math.round((a/t)*100); }

function Badge({children}){ return <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 shadow-sm">{children}</span>; }
function Card({title,subtitle,children,right}){
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          {title ? <div className="text-base font-semibold text-slate-900">{title}</div> : null}
          {subtitle ? <div className="mt-0.5 text-sm text-slate-600">{subtitle}</div> : null}
        </div>
        {right}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}
function PrimaryButton({children,onClick,disabled}){
  return (
    <button onClick={onClick} disabled={disabled}
      className={`w-full rounded-2xl px-4 py-3 text-sm font-semibold shadow-sm transition active:scale-[0.99] ${disabled ? "bg-slate-200 text-slate-500" : "bg-slate-900 text-white hover:bg-slate-800"}`}>
      {children}
    </button>
  );
}
function GhostButton({children,onClick}){
  return (
    <button onClick={onClick}
      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-50 active:scale-[0.99]">
      {children}
    </button>
  );
}
function SmallButton({children,onClick}){
  return (
    <button onClick={onClick}
      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-slate-50 active:scale-[0.99]">
      {children}
    </button>
  );
}
function Meter({left,right,labelLeft,labelRight,valueLeftPct}){
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-slate-600"><span>{labelLeft}</span><span>{labelRight}</span></div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div className="h-2 bg-slate-900" style={{ width: `${valueLeftPct}%` }} />
      </div>
      <div className="mt-1 flex items-center justify-between text-xs text-slate-700">
        <span className="font-semibold">{left} {valueLeftPct}%</span>
        <span className="font-semibold">{right} {100 - valueLeftPct}%</span>
      </div>
    </div>
  );
}
function SectionTitle({children}){ return <div className="text-sm font-semibold text-slate-900">{children}</div>; }
function List({items}){ return <ul className="space-y-2">{items.map((t,i)=>(<li key={i} className="flex gap-2 text-sm text-slate-700"><span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-slate-900" /><span>{t}</span></li>))}</ul>; }
function Divider(){ return <div className="my-4 h-px w-full bg-slate-200" />; }
function formatDateJP(dateISO){ const d=new Date(dateISO); if(Number.isNaN(d.getTime())) return dateISO; return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`; }

function useCopy(){
  const [copied,setCopied]=useState(false);
  const copy = async (text)=>{
    try{ await navigator.clipboard.writeText(text); setCopied(true); setTimeout(()=>setCopied(false),1200); }
    catch{
      const ta=document.createElement("textarea"); ta.value=text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
      setCopied(true); setTimeout(()=>setCopied(false),1200);
    }
  };
  return {copied,copy};
}
function buildShareText(type){
  const p=PROFILES[type]; if(!p) return "";
  return [`MBTI×投資診断：${type}（${p.name}）`,`一言：${p.catch}`,"", "今日からのルール：", ...p.rules.map((r,i)=>`${i+1}. ${r}`)].join("\n");
}

export default function App(){
  const [state,setState]=useState(()=>loadState());
  useEffect(()=>{ saveState(state); },[state]);

  const scores = useMemo(()=>computeScores(state.answers),[state.answers]);
  const inferredType = useMemo(()=>scoreToType(scores),[scores]);
  const resultType = state.resultType || inferredType || state.manualType || "";
  const profile = PROFILES[resultType];
  const {copied,copy} = useCopy();

  const go = (step)=>setState(s=>({ ...s, step }));
  const resetAll = ()=>{ setState({ ...DEFAULT_STATE, step:"home" }); try{ localStorage.removeItem(LS_KEY); }catch{} };

  const answeredCount = Object.values(state.answers).filter(Boolean).length;
  const startQuiz = ()=> setState(s=>({ ...s, step:"quiz", answers:{}, resultType:"" }));
  const pickManual = ()=> setState(s=>({ ...s, step:"pick" }));
  const setManualType = (t)=> setState(s=>({ ...s, manualType:t, resultType:t, step:"result" }));
  const answer = (qid,pick)=> setState(s=>({ ...s, answers:{ ...s.answers, [qid]:pick } }));
  const finishQuiz = ()=> setState(s=>({ ...s, resultType: inferredType, step:"result" }));
  const addLog = ({mood,ruleScore,note})=>{
    const today=new Date(); const dateISO=new Date(today.getFullYear(),today.getMonth(),today.getDate()).toISOString();
    setState(s=>({ ...s, logs:[{dateISO,mood,ruleScore,note}, ...(s.logs||[])].slice(0,24) }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-4 py-6">
        <header className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-500">Web版MVP</div>
            <div className="text-xl font-extrabold tracking-tight text-slate-900">MBTI×投資診断</div>
            <div className="mt-1 text-sm text-slate-600">性格＝売買癖。あなたが事故るポイントを先に潰す。</div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <SmallButton onClick={resetAll}>初期化</SmallButton>
            <div className="text-[11px] text-slate-500">保存：端末内</div>
          </div>
        </header>

        <main className="mt-6 space-y-4">
          {state.step==="home" && (
            <>
              <Card title="まずはここから" subtitle="MBTIが分かる人は一発。分からない人は1分診断。">
                <div className="grid gap-3 sm:grid-cols-2">
                  <PrimaryButton onClick={pickManual}>MBTIを選んで結果を見る</PrimaryButton>
                  <GhostButton onClick={startQuiz}>1分診断をする（12問）</GhostButton>
                </div>
                <Divider />
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-sm font-semibold text-slate-900">出るもの</div>
                    <div className="mt-1 text-sm text-slate-700">強み / 弱み / 失敗パターン / 今日からのルール</div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-sm font-semibold text-slate-900">使い方</div>
                    <div className="mt-1 text-sm text-slate-700">ルールだけ守る。相場は見すぎない。</div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-sm font-semibold text-slate-900">注意</div>
                    <div className="mt-1 text-sm text-slate-700">これは一般情報。最終判断は自己責任。</div>
                  </div>
                </div>
              </Card>

              {(state.resultType || state.manualType) && (
                <Card title="前回の結果" subtitle={`保存されているタイプ：${state.resultType || state.manualType}`}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <PrimaryButton onClick={()=>go("result")}>結果を開く</PrimaryButton>
                    <GhostButton onClick={startQuiz}>もう一度診断</GhostButton>
                  </div>
                </Card>
              )}
            </>
          )}

          {state.step==="pick" && (
            <Card title="MBTIを選ぶ" subtitle="既にMBTIが分かるならここが最速。" right={<SmallButton onClick={()=>go("home")}>戻る</SmallButton>}>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TYPE_ORDER.map(t=>(
                  <button key={t} onClick={()=>setManualType(t)}
                    className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-50 active:scale-[0.99]">
                    <div className="flex items-center justify-between"><span>{t}</span><span className="text-xs text-slate-500">→</span></div>
                    <div className="mt-1 text-xs text-slate-600">{PROFILES[t].name}</div>
                  </button>
                ))}
              </div>
              <Divider />
              <div className="text-sm text-slate-600">
                分からない場合は <button className="font-semibold text-slate-900 underline" onClick={startQuiz}>1分診断</button> を使って。
              </div>
            </Card>
          )}

          {state.step==="quiz" && (
            <Card title="1分診断（12問）" subtitle={`回答：${answeredCount}/${QUIZ.length}　終わったら結果に進める`} right={<SmallButton onClick={()=>go("home")}>中断</SmallButton>}>
              <div className="space-y-4">
                {QUIZ.map((q,idx)=>{
                  const picked = state.answers[q.id];
                  return (
                    <div key={q.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-900">Q{idx+1}</div>
                        <Badge>{q.pair}</Badge>
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <button onClick={()=>answer(q.id,q.a.pick)}
                          className={`rounded-2xl border px-3 py-3 text-left text-sm shadow-sm transition active:scale-[0.99] ${picked===q.a.pick ? "border-slate-900 bg-white":"border-slate-200 bg-white hover:bg-slate-50"}`}>
                          <div className="text-xs font-semibold text-slate-500">{q.a.pick}</div>
                          <div className="mt-1 text-slate-900">{q.a.text}</div>
                        </button>
                        <button onClick={()=>answer(q.id,q.b.pick)}
                          className={`rounded-2xl border px-3 py-3 text-left text-sm shadow-sm transition active:scale-[0.99] ${picked===q.b.pick ? "border-slate-900 bg-white":"border-slate-200 bg-white hover:bg-slate-50"}`}>
                          <div className="text-xs font-semibold text-slate-500">{q.b.pick}</div>
                          <div className="mt-1 text-slate-900">{q.b.text}</div>
                        </button>
                      </div>
                    </div>
                  );
                })}
                <div className="grid gap-3 sm:grid-cols-2">
                  <GhostButton onClick={()=>setState(s=>({ ...s, answers:{} }))}>回答をクリア</GhostButton>
                  <PrimaryButton onClick={finishQuiz} disabled={answeredCount<QUIZ.length}>結果を見る</PrimaryButton>
                </div>
              </div>
            </Card>
          )}

          {state.step==="result" && profile && (
            <>
              <Card title={`${resultType}（${profile.name}）`} subtitle={profile.catch}
                right={<div className="flex items-center gap-2">
                  <SmallButton onClick={()=>{ const t=buildShareText(resultType); if(t) copy(t); }}>{copied?"コピー済":"結果をコピー"}</SmallButton>
                  <SmallButton onClick={()=>go("home")}>ホーム</SmallButton>
                </div>}
              >
                <div className="flex flex-wrap gap-2"><Badge>一般情報</Badge><Badge>投資助言ではない</Badge><Badge>ルール重視</Badge></div>
                <Divider />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2"><SectionTitle>強み</SectionTitle><List items={profile.strengths} /></div>
                  <div className="space-y-2"><SectionTitle>弱み</SectionTitle><List items={profile.pitfalls} /></div>
                </div>
                <Divider />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2"><SectionTitle>事故りやすいトリガー</SectionTitle><List items={profile.triggers} /></div>
                  <div className="space-y-2"><SectionTitle>今日からのルール</SectionTitle><List items={profile.rules} /></div>
                </div>
                <Divider />
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-sm font-semibold text-slate-900">ポートフォリオの向き</div>
                  <div className="mt-1 text-sm text-slate-700">{profile.portfolioFit}</div>
                </div>
                <Divider />
                <SectionTitle>3つの運用例（一般的な例）</SectionTitle>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {Object.entries(PORTFOLIO).map(([k,v])=>(
                    <div key={k} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                      <div className="text-sm font-semibold text-slate-900">{v.title}</div>
                      <div className="mt-1 text-xs text-slate-600">{v.desc}</div>
                      <div className="mt-3 space-y-2">
                        {v.example.map((row,i)=>(
                          <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                            <div className="text-xs font-semibold text-slate-900">{row.k}</div>
                            <div className="mt-0.5 text-xs text-slate-600">{row.v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <Divider />
                <div className="text-xs text-slate-600">
                  注意：本アプリは一般的な情報提供であり、特定の銘柄・タイミング・利益を保証しません。投資判断はご自身の責任で行ってください。
                </div>
              </Card>

              <WeeklyCheck logs={state.logs} onAdd={addLog} />

              <Card title="診断の内訳（任意）" subtitle="簡易診断の偏りを表示。手動選択の場合は参考程度。">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Meter left="E" right="I" labelLeft="外向" labelRight="内向" valueLeftPct={pct(scores.E,scores.I)} />
                  <Meter left="S" right="N" labelLeft="現実" labelRight="直感" valueLeftPct={pct(scores.S,scores.N)} />
                  <Meter left="T" right="F" labelLeft="論理" labelRight="感情" valueLeftPct={pct(scores.T,scores.F)} />
                  <Meter left="J" right="P" labelLeft="計画" labelRight="柔軟" valueLeftPct={pct(scores.J,scores.P)} />
                </div>
                <Divider />
                <div className="grid gap-3 sm:grid-cols-2">
                  <GhostButton onClick={startQuiz}>もう一度診断</GhostButton>
                  <PrimaryButton onClick={pickManual}>MBTIを選び直す</PrimaryButton>
                </div>
              </Card>
            </>
          )}

          {state.step==="result" && !profile && (
            <Card title="結果が見つからない" subtitle="タイプが未選択か、データが壊れている可能性があります。">
              <div className="grid gap-3 sm:grid-cols-2">
                <PrimaryButton onClick={pickManual}>MBTIを選ぶ</PrimaryButton>
                <GhostButton onClick={startQuiz}>1分診断をする</GhostButton>
              </div>
            </Card>
          )}
        </main>

        <footer className="mt-10 pb-10 text-center text-xs text-slate-500">© MBTI×投資 MVP（ローカル保存）</footer>
      </div>
    </div>
  );
}

function WeeklyCheck({ logs, onAdd }){
  const [mood,setMood]=useState("ふつう");
  const [ruleScore,setRuleScore]=useState(70);
  const [note,setNote]=useState("");

  const add=()=>{
    const rs = clamp(Number(ruleScore)||0,0,100);
    onAdd({ mood, ruleScore: rs, note: note.trim() });
    setNote("");
  };

  return (
    <Card title="週次チェック（継続のための仕組み）" subtitle="相場を当てるより、ルールを守る。">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs font-semibold text-slate-600">今週の気分</div>
          <select value={mood} onChange={(e)=>setMood(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
            <option>最高</option><option>良い</option><option>ふつう</option><option>不安</option><option>焦り</option><option>怖い</option>
          </select>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs font-semibold text-slate-600">ルール遵守スコア（0〜100）</div>
          <input type="range" min={0} max={100} value={ruleScore} onChange={(e)=>setRuleScore(e.target.value)} className="mt-3 w-full" />
          <div className="mt-2 text-sm font-semibold text-slate-900">{ruleScore}</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs font-semibold text-slate-600">メモ（任意）</div>
          <textarea value={note} onChange={(e)=>setNote(e.target.value)} rows={3} className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm" placeholder="焦った原因、見たニュース、やった行動など" />
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <PrimaryButton onClick={add}>今日のログを保存</PrimaryButton>
        <GhostButton onClick={()=>{ setMood("ふつう"); setRuleScore(70); setNote(""); }}>入力をリセット</GhostButton>
      </div>

      <Divider />

      <div className="text-sm font-semibold text-slate-900">最近のログ</div>
      {(!logs || logs.length===0) && <div className="mt-2 text-sm text-slate-600">まだログがありません。週1でも良いので残すと改善点が見える。</div>}

      <div className="mt-3 space-y-2">
        {(logs||[]).slice(0,8).map((l,idx)=>(
          <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-slate-900">{formatDateJP(l.dateISO)}</div>
              <div className="flex gap-2">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700">気分：{l.mood}</span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700">遵守：{l.ruleScore}</span>
              </div>
            </div>
            {l.note ? <div className="mt-2 text-sm text-slate-700">{l.note}</div> : null}
          </div>
        ))}
      </div>

      <Divider />

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
        <div className="text-sm font-semibold text-slate-900">おすすめの週次ルーティン（3分）</div>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-700">
          <li>今週、売買したくなった“感情”を1つ書く</li>
          <li>ルールを破ったなら、原因を1つに絞る</li>
          <li>次週の対策を1つだけ決める（増やさない）</li>
        </ol>
      </div>
    </Card>
  );
}
