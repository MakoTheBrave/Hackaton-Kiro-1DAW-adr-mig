import { TextoLegalView } from '../components/TextoLegalView';
import { AVISO_LEGAL } from '../data/legalTexts';

export default function AvisoLegalPage() {
  return <TextoLegalView texto={AVISO_LEGAL} />;
}
