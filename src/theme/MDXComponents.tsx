import MDXComponents from '@theme-original/MDXComponents';
import DeepDive from '@site/src/components/DeepDive';
import Quiz from '@site/src/components/Quiz';
import Term from '@site/src/components/Term';
import GlossaryTable from '@site/src/components/GlossaryTable';
import LinearFit from '@site/src/components/interactive/LinearFit';
import MatrixPlayground from '@site/src/components/interactive/MatrixPlayground';
import ProbabilityLab from '@site/src/components/interactive/ProbabilityLab';
import GradientPlayground from '@site/src/components/interactive/GradientPlayground';
import NgramPlayground from '@site/src/components/interactive/NgramPlayground';
import BpePlayground from '@site/src/components/interactive/BpePlayground';
import EmbeddingMap from '@site/src/components/interactive/EmbeddingMap';
import NeuronPlayground from '@site/src/components/interactive/NeuronPlayground';
import ReluStack from '@site/src/components/interactive/ReluStack';
import LossSurface from '@site/src/components/interactive/LossSurface';
import BackpropAnimation from '@site/src/components/interactive/BackpropAnimation';
import TrainingLab from '@site/src/components/interactive/TrainingLab';
import AttentionPlayground from '@site/src/components/interactive/AttentionPlayground';
import TransformerFlow from '@site/src/components/interactive/TransformerFlow';
import SamplingPlayground from '@site/src/components/interactive/SamplingPlayground';
import DataPipeline from '@site/src/components/interactive/DataPipeline';
import PackingDemo from '@site/src/components/interactive/PackingDemo';
import ScalingCalculator from '@site/src/components/interactive/ScalingCalculator';
import ParallelismViz from '@site/src/components/interactive/ParallelismViz';
import RlhfLab from '@site/src/components/interactive/RlhfLab';
import RejectionSamplingLab from '@site/src/components/interactive/RejectionSamplingLab';
import LoraLab from '@site/src/components/interactive/LoraLab';
import FinetuneDecider from '@site/src/components/interactive/FinetuneDecider';
import KvCacheDemo from '@site/src/components/interactive/KvCacheDemo';
import QuantizationDemo from '@site/src/components/interactive/QuantizationDemo';
import JudgeGame from '@site/src/components/interactive/JudgeGame';
import ErrorAnalysisLab from '@site/src/components/interactive/ErrorAnalysisLab';
import EvalStats from '@site/src/components/interactive/EvalStats';
import MoeDemo from '@site/src/components/interactive/MoeDemo';
import Panorama from '@site/src/components/interactive/Panorama';
import TracePlayer from '@site/src/components/interactive/TracePlayer';
import ToolCallLab from '@site/src/components/interactive/ToolCallLab';
import PlannerCompare from '@site/src/components/interactive/PlannerCompare';
import ContextManager from '@site/src/components/interactive/ContextManager';
import PatternStudio from '@site/src/components/interactive/PatternStudio';
import MultiAgentTheater from '@site/src/components/interactive/MultiAgentTheater';
import SweAgentReplay from '@site/src/components/interactive/SweAgentReplay';
import ErrorCompounding from '@site/src/components/interactive/ErrorCompounding';
import TraceDebugger from '@site/src/components/interactive/TraceDebugger';
import InjectionLab from '@site/src/components/interactive/InjectionLab';
import ClosedVsOpenBook from '@site/src/components/interactive/ClosedVsOpenBook';
import SemanticSearchLab from '@site/src/components/interactive/SemanticSearchLab';
import ChunkingLab from '@site/src/components/interactive/ChunkingLab';
import RetrievalArena from '@site/src/components/interactive/RetrievalArena';
import RerankLab from '@site/src/components/interactive/RerankLab';
import RagPipeline from '@site/src/components/interactive/RagPipeline';
import FailureDiagnoser from '@site/src/components/interactive/FailureDiagnoser';
import GraphRagDemo from '@site/src/components/interactive/GraphRagDemo';
import RagVsLongContext from '@site/src/components/interactive/RagVsLongContext';
import QueryRewriteLab from '@site/src/components/interactive/QueryRewriteLab';
import AclLab from '@site/src/components/interactive/AclLab';
import ReindexCost from '@site/src/components/interactive/ReindexCost';

/**
 * 注册为 MDX 全局组件：所有 .mdx 文档无需 import 即可直接使用
 * <DeepDive>、<Quiz>、<Term>、<LinearFit /> 等。
 */
export default {
  ...MDXComponents,
  DeepDive,
  Quiz,
  Term,
  GlossaryTable,
  LinearFit,
  MatrixPlayground,
  ProbabilityLab,
  GradientPlayground,
  NgramPlayground,
  BpePlayground,
  EmbeddingMap,
  NeuronPlayground,
  ReluStack,
  LossSurface,
  BackpropAnimation,
  TrainingLab,
  AttentionPlayground,
  TransformerFlow,
  SamplingPlayground,
  DataPipeline,
  PackingDemo,
  ScalingCalculator,
  ParallelismViz,
  RlhfLab,
  RejectionSamplingLab,
  LoraLab,
  FinetuneDecider,
  KvCacheDemo,
  QuantizationDemo,
  JudgeGame,
  ErrorAnalysisLab,
  EvalStats,
  MoeDemo,
  Panorama,
  TracePlayer,
  ToolCallLab,
  PlannerCompare,
  ContextManager,
  PatternStudio,
  MultiAgentTheater,
  SweAgentReplay,
  ErrorCompounding,
  TraceDebugger,
  InjectionLab,
  ClosedVsOpenBook,
  SemanticSearchLab,
  ChunkingLab,
  RetrievalArena,
  RerankLab,
  RagPipeline,
  FailureDiagnoser,
  GraphRagDemo,
  RagVsLongContext,
  QueryRewriteLab,
  AclLab,
  ReindexCost,
};
