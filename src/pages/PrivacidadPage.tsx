import { TextoLegalView } from '../components/TextoLegalView';
import { POLITICA_PRIVACIDAD } from '../data/legalTexts';

export default function PrivacidadPage() {
  return <TextoLegalView texto={POLITICA_PRIVACIDAD} />;
}
