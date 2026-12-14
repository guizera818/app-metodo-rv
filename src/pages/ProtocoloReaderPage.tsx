import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeftIcon, DownloadIcon } from '../components/icons/index.jsx';
import { PdfReader } from '../components/PdfReader';
import { PROTOCOLO_CARDS } from '../data/protocoloData';
import { markProtocoloRead } from '../utils/storage';

function CalendarioPage() {
  const navigate = useNavigate();
  const [showReader, setShowReader] = useState(false);

  const handleDownload = () => {
    markProtocoloRead('pa-calendario');
    const link = document.createElement('a');
    link.href = '/pdfs/calendario-preparacion.pdf';
    link.download = 'Calendario-de-Preparacion.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    markProtocoloRead('pa-calendario');
    const printWindow = window.open('/pdfs/calendario-preparacion.pdf', '_blank');
    if (printWindow) {
      printWindow.addEventListener('load', () => {
        printWindow.print();
      });
    }
  };

  if (showReader) {
    return (
      <PdfReader
        itemId="pa-calendario"
        itemType="bonus"
        title="Calendario de Preparación"
        filename="calendario-preparacion.pdf"
      />
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-primary)]">
      <header
        className="fixed top-0 left-0 right-0 z-30 border-b border-[var(--border)]/50 backdrop-blur-[12px]"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-primary) 90%, transparent)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <div className="mx-auto flex h-[52px] max-w-4xl items-center justify-between px-3">
          <button
            type="button"
            onClick={() => navigate('/home')}
            aria-label="Volver al inicio"
            className="ghost-button flex min-h-[44px] min-w-[44px] items-center justify-start text-[var(--text-primary)]"
          >
            <ChevronLeftIcon size={20} color="var(--text-primary)" />
          </button>
          <h1 className="max-w-[60vw] truncate text-center text-[14px] font-medium text-[var(--text-primary)]">
            Calendario de Preparación
          </h1>
          <div className="min-w-[44px]" />
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 pt-[52px] pb-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[var(--accent-gold)]/15">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
              <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
            </svg>
          </div>

          <h2 className="mt-5 text-[20px] font-semibold text-[var(--text-primary)]">
            Calendario de Preparación
          </h2>
          <p className="mt-2 max-w-[300px] text-[14px] leading-relaxed text-[var(--text-secondary)]">
            Organiza tu semana de protocolo avanzado. Descárgalo e imprímelo para tenerlo siempre a la vista.
          </p>
        </div>

        <div className="mt-8 flex w-full max-w-[300px] flex-col gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="cta-button flex items-center justify-center gap-2 rounded-[12px] bg-[var(--accent-gold)] p-4 text-[14px] font-semibold uppercase tracking-wide text-white"
          >
            <DownloadIcon size={18} color="white" />
            Descargar PDF
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="cta-button flex items-center justify-center gap-2 rounded-[12px] border border-[var(--accent-gold)] p-4 text-[14px] font-semibold uppercase tracking-wide text-[var(--accent-gold)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Imprimir
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowReader(true)}
          className="ghost-button mt-6 text-[13px] text-[var(--text-secondary)] underline underline-offset-2"
        >
          Leer en la app
        </button>
      </main>
    </div>
  );
}

function ContentSection({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h3 className="text-[17px] font-bold text-[var(--text-primary)]">{title}</h3>
      {subtitle && (
        <p className="mt-1 text-[13px] italic text-[var(--text-secondary)]">{subtitle}</p>
      )}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-[14px] leading-[1.6] text-[var(--text-primary)]" style={{ color: '#666' }}>{children}</p>;
}

function DarkParagraph({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-[14px] leading-[1.6] text-[var(--text-primary)]">{children}</p>;
}

function GoldBulletList({ items }: { items: string[] }) {
  return (
    <ul className="mb-3 space-y-2 pl-1">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-[14px] leading-[1.6] text-[var(--text-primary)]">
          <span className="mt-[8px] h-[6px] w-[6px] shrink-0 rounded-full bg-[#D4A843]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function WarningBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 rounded-[8px] border-l-[3px] border-[#D4A843] bg-[#FFF8F0] p-4 dark:bg-[#1a1708]">
      <div className="text-[13px] leading-[1.6] text-[var(--text-primary)]">{children}</div>
    </div>
  );
}

function DataTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="mb-4 overflow-x-auto rounded-[8px] border border-[#E8E0D8]">
      <table className="w-full text-left text-[13px]">
        <thead>
          <tr className="bg-[#F5EDE0] dark:bg-[#2a2418]">
            {headers.map((h, i) => (
              <th key={i} className="border-b border-[#E8E0D8] px-3 py-2 font-semibold text-[var(--text-primary)]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className="border-b border-[#E8E0D8] last:border-b-0">
              {row.map((cell, ci) => (
                <td key={ci} className="px-3 py-2 text-[var(--text-primary)]">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TestDelCanalContent() {
  return (
    <>
      <ContentSection title="¿Qué es el Test del Canal?" subtitle="Descubre en 10 segundos si tu canal folicular está obstruido">
        <DarkParagraph>Una prueba casera que puedes hacer frente al espejo, sin aparatos, sin productos, en diez segundos. Te dice si hay acumulación de residuos bloqueando el camino entre tu cuero cabelludo y la raíz de tu cabello.</DarkParagraph>
        <DarkParagraph>Hazlo antes de empezar el Protocolo Canal Activo (tu punto de partida) y repítelo cada semana para ver cómo tu cuero cabelludo responde.</DarkParagraph>
      </ContentSection>

      <ContentSection title="Cómo hacer el test">
        <div className="space-y-4">
          <div>
            <p className="text-[14px] font-bold text-[var(--text-primary)]">Paso 1 — Espera 24 horas después de tu último lavado</p>
            <DarkParagraph>No hagas el test con el cabello recién lavado. Necesitas que tu cuero cabelludo esté en su estado natural, con al menos un día sin shampoo.</DarkParagraph>
          </div>
          <div>
            <p className="text-[14px] font-bold text-[var(--text-primary)]">Paso 2 — Separa tu cabello en la coronilla</p>
            <DarkParagraph>Con los dedos, abre una raya en la parte superior de tu cabeza, donde el cabello es más fino o donde notas más caída.</DarkParagraph>
          </div>
          <div>
            <p className="text-[14px] font-bold text-[var(--text-primary)]">Paso 3 — Presiona con la yema del dedo índice</p>
            <DarkParagraph>Presiona firmemente con la yema del dedo (no con la uña) directamente sobre el cuero cabelludo expuesto. Mantén la presión 3 segundos y suelta.</DarkParagraph>
          </div>
          <div>
            <p className="text-[14px] font-bold text-[var(--text-primary)]">Paso 4 — Mira tu dedo</p>
          </div>
        </div>
      </ContentSection>

      <ContentSection title="Interpreta tu resultado">
        <div className="space-y-3 mb-4">
          <div className="rounded-[8px] border border-[#E8E0D8] bg-[var(--bg-card)] p-3">
            <p className="text-[14px] font-semibold text-[var(--text-primary)]">🟢 Canal limpio</p>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">Nada visible — dedo limpio y seco. Tu canal está despejado. El aceite del ritual puede llegar a la raíz sin obstáculos.</p>
          </div>
          <div className="rounded-[8px] border border-[#E8E0D8] bg-[var(--bg-card)] p-3">
            <p className="text-[14px] font-semibold text-[var(--text-primary)]">🟡 Acumulación leve</p>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">Brillo ligero — una capa fina de grasa apenas visible. La exfoliación semanal va a limpiar esto en 2-3 semanas.</p>
          </div>
          <div className="rounded-[8px] border border-[#E8E0D8] bg-[var(--bg-card)] p-3">
            <p className="text-[14px] font-semibold text-[var(--text-primary)]">🟠 Acumulación moderada</p>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">Residuo visible — grasa, escamas blancas o una pasta entre transparente y amarillenta. Con el Esfoliante de la Bachan, en 3-4 semanas vas a notar la diferencia.</p>
          </div>
          <div className="rounded-[8px] border border-[#E8E0D8] bg-[var(--bg-card)] p-3">
            <p className="text-[14px] font-semibold text-[var(--text-primary)]">🔴 Acumulación severa</p>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">Capa gruesa — grasa espesa, escamas grandes, o sensación cerosa/pegajosa. La exfoliación semanal es especialmente importante para ti. Dale 4-6 semanas.</p>
          </div>
        </div>
      </ContentSection>

      <ContentSection title="Tu registro de progreso semanal">
        <DarkParagraph>Repite el test cada semana, el mismo día, antes de exfoliar. Anota tu resultado:</DarkParagraph>
        <DataTable
          headers={['Semana', 'Resultado']}
          rows={[
            ['Inicio (antes del protocolo)', '🟢 🟡 🟠 🔴'],
            ['Semana 1', '🟢 🟡 🟠 🔴'],
            ['Semana 2', '🟢 🟡 🟠 🔴'],
            ['Semana 3', '🟢 🟡 🟠 🔴'],
            ['Semana 4', '🟢 🟡 🟠 🔴'],
            ['Semana 5', '🟢 🟡 🟠 🔴'],
            ['Semana 6', '🟢 🟡 🟠 🔴'],
          ]}
        />
      </ContentSection>

      <ContentSection title="¿Qué esperar?">
        <DarkParagraph>La mayoría de las mujeres empieza en 🟡 o 🟠. Después de 3-4 semanas de exfoliación semanal con el Esfoliante de la Bachan, el resultado baja a 🟢. Cuando llegues a 🟢 consistentemente, tu canal está limpio y el aceite del ritual está llegando directamente a la fábrica. Es ahí donde los resultados se aceleran.</DarkParagraph>
      </ContentSection>
    </>
  );
}

function EsfolianteContent() {
  return (
    <>
      <ContentSection title="¿Qué es?" subtitle="La receta original del consultorio de la Doctora Mariana">
        <DarkParagraph>Una exfoliación suave del cuero cabelludo que elimina la acumulación de sebo, siliconas, residuos de productos y descamación que tapan el canal folicular — el pequeño túnel por donde el aceite del ritual necesita pasar para llegar a la raíz.</DarkParagraph>
        <DarkParagraph>Hazlo una vez por semana, antes de la noche de ritual. Tres minutos. Con las manos.</DarkParagraph>
      </ContentSection>

      <ContentSection title="Lista de compras">
        <DataTable
          headers={['Ingrediente', 'Cantidad', 'Función']}
          rows={[
            ['Azúcar mascabado (morena)', '2 cucharadas', 'Exfoliante físico suave — los granos se disuelven con el masaje'],
            ['Arcilla blanca (caolín)', '1 cucharada', 'Absorbe el exceso de sebo y residuos químicos sin resecar'],
            ['Aceite de coco virgen', '1 cucharada', 'Vehículo que permite que la mezcla se deslice y protege el cuero cabelludo'],
          ]}
        />
        <DarkParagraph><strong>Costo total estimado:</strong> menos de US$2 (rinde para varias aplicaciones).</DarkParagraph>
      </ContentSection>

      <ContentSection title="Preparación">
        <GoldBulletList items={[
          'En un recipiente pequeño (puede ser un vaso o un bowl), coloca las 2 cucharadas de azúcar mascabado.',
          'Agrega 1 cucharada de arcilla blanca. Mezcla en seco con una cuchara.',
          'Agrega 1 cucharada de aceite de coco (si está sólido, caliéntalo unos segundos en el microondas o entre las palmas de tus manos hasta que se derrita).',
          'Mezcla todo hasta obtener una pasta granulosa y húmeda. No debe quedar líquida ni demasiado seca.',
        ]} />
        <WarningBox>
          <strong>Nota:</strong> Prepara la mezcla fresca cada vez. No la guardes de una semana para otra.
        </WarningBox>
      </ContentSection>

      <ContentSection title="Cómo aplicar — Paso a paso">
        <div className="space-y-4">
          <div>
            <p className="text-[14px] font-bold text-[var(--text-primary)]">Paso 1 — Moja tu cuero cabelludo</p>
            <DarkParagraph>Moja tu cabello con agua tibia. No uses shampoo antes. El cabello debe estar húmedo, no empapado.</DarkParagraph>
          </div>
          <div>
            <p className="text-[14px] font-bold text-[var(--text-primary)]">Paso 2 — Aplica la mezcla solo en el cuero cabelludo</p>
            <DarkParagraph>Separa tu cabello en secciones con los dedos y aplica la pasta directamente sobre el cuero cabelludo. No en el largo del cabello — solo en la raíz.</DarkParagraph>
          </div>
          <div>
            <p className="text-[14px] font-bold text-[var(--text-primary)]">Paso 3 — Masajea con la punta de los dedos</p>
            <DarkParagraph>Con la punta de los dedos (nunca con las uñas), haz movimientos circulares suaves por todo el cuero cabelludo. Empieza por los lados, sube hacia la coronilla y termina en la nuca. Presión firme pero sin dolor.</DarkParagraph>
            <DarkParagraph><strong>Duración:</strong> 3 minutos. Puedes usar un temporizador.</DarkParagraph>
          </div>
          <div>
            <p className="text-[14px] font-bold text-[var(--text-primary)]">Paso 4 — Enjuaga con agua tibia</p>
            <DarkParagraph>Enjuaga bien hasta que no quede ningún grano. Puedes usar un poco de shampoo suave si lo necesitas, pero generalmente el agua tibia es suficiente.</DarkParagraph>
          </div>
          <div>
            <p className="text-[14px] font-bold text-[var(--text-primary)]">Paso 5 — Seca y aplica el aceite del ritual</p>
            <DarkParagraph>Seca tu cabello normalmente y esa misma noche aplica el aceite del Ritual Ichi Ni San. El canal está limpio y abierto — el aceite va a penetrar mucho más profundo.</DarkParagraph>
          </div>
        </div>
      </ContentSection>

      <ContentSection title="Frecuencia recomendada">
        <DataTable
          headers={['Semana', 'Día de exfoliación', 'Día de ritual']}
          rows={[
            ['Cada semana', '1 vez (antes de aplicar el aceite)', 'Después de la exfoliación'],
          ]}
        />
        <DarkParagraph><strong>Regla simple:</strong> Exfolia → enjuaga → seca → aplica el aceite → duerme. Todo en la misma noche.</DarkParagraph>
      </ContentSection>

      <ContentSection title="Precauciones">
        <WarningBox>
          <ul className="space-y-2">
            <li>Si tienes heridas abiertas, irritación severa o dermatitis diagnosticada en el cuero cabelludo, consulta a tu dermatólogo antes de exfoliar.</li>
            <li>Si sientes ardor o molestia durante la aplicación, enjuaga inmediatamente. La exfoliación debe sentirse agradable, nunca dolorosa.</li>
            <li>No uses azúcar refinada (blanca) — los granos son más duros y pueden irritar.</li>
            <li>No exfolies más de una vez por semana. El cuero cabelludo necesita tiempo para regenerar su capa protectora natural.</li>
          </ul>
        </WarningBox>
      </ContentSection>
    </>
  );
}

function TonicoContent() {
  return (
    <>
      <ContentSection title="¿Qué es?" subtitle="El enjuague final que sella el canal">
        <DarkParagraph>Un enjuague natural de vinagre de manzana y romero que se aplica después de retirar el aceite del ritual por la mañana. Hace dos cosas: cierra las cutículas del cabello (dejándolo más brillante y suave) y equilibra el pH del cuero cabelludo, impidiendo que los residuos se acumulen de nuevo tan rápido.</DarkParagraph>
        <DarkParagraph>Es el paso final que mis pacientes del consultorio siempre hacían después del tratamiento. Es lo que mantiene el canal limpio entre una exfoliación y la siguiente.</DarkParagraph>
      </ContentSection>

      <ContentSection title="Lista de compras">
        <DataTable
          headers={['Ingrediente', 'Cantidad', 'Dónde lo encuentras']}
          rows={[
            ['Vinagre de manzana orgánico (con "madre")', '2 cucharadas', 'Supermercado, sección de vinagres'],
            ['Romero fresco (o seco)', '2 ramitas frescas o 1 cucharada de hojas secas', 'Supermercado o mercado local'],
            ['Agua filtrada o hervida (tibia)', '1 taza (250 ml)', 'Tu cocina'],
          ]}
        />
        <DarkParagraph><strong>Costo total estimado:</strong> menos de US$1 por aplicación.</DarkParagraph>
      </ContentSection>

      <ContentSection title="Preparación">
        <div className="mb-4">
          <p className="text-[14px] font-bold text-[var(--text-primary)] mb-2">Opción A — Rápida (5 minutos)</p>
          <GoldBulletList items={[
            'Calienta 1 taza de agua hasta que esté tibia (no hirviendo).',
            'Agrega las 2 ramitas de romero fresco (o 1 cucharada de hojas secas).',
            'Deja reposar 5 minutos. Retira el romero.',
            'Agrega 2 cucharadas de vinagre de manzana. Mezcla.',
            'Listo para usar.',
          ]} />
        </div>
        <div>
          <p className="text-[14px] font-bold text-[var(--text-primary)] mb-2">Opción B — Infusión concentrada (prepara para toda la semana)</p>
          <GoldBulletList items={[
            'Hierve 2 tazas de agua.',
            'Agrega un puñado generoso de romero fresco o 3 cucharadas de hojas secas.',
            'Apaga el fuego, tapa y deja reposar 30 minutos.',
            'Cuela y guarda en un frasco de vidrio en el refrigerador (dura hasta 7 días).',
            'Cuando vayas a usar: mezcla media taza de esta infusión con 1 cucharada de vinagre de manzana.',
          ]} />
        </div>
      </ContentSection>

      <ContentSection title="Cómo aplicar">
        <GoldBulletList items={[
          'Por la mañana, después de retirar el aceite del ritual con el shampoo de la Bachan, enjuaga tu cabello normalmente.',
          'Como último paso, vierte el tónico lentamente sobre tu cuero cabelludo, distribuyendo con los dedos por toda la cabeza.',
          'No enjuagues. Deja que se seque naturalmente. El olor del vinagre desaparece en 10-15 minutos al secarse.',
          'Peina como de costumbre.',
        ]} />
      </ContentSection>

      <ContentSection title="Frecuencia">
        <DarkParagraph>Úsalo cada vez que retires el aceite del ritual — es decir, la mañana siguiente a tu noche de ritual. Si exfoliaste la noche anterior, el tónico sella lo que el esfoliante abrió.</DarkParagraph>
      </ContentSection>

      <ContentSection title="Precauciones">
        <WarningBox>
          <ul className="space-y-2">
            <li>Nunca uses vinagre puro (sin diluir) directamente en el cuero cabelludo. Siempre diluido en agua.</li>
            <li>Si tienes heridas abiertas o irritación, espera a que sanen antes de aplicar.</li>
            <li>Si tu cabello está teñido, el vinagre de manzana es seguro — de hecho, ayuda a fijar el color. Pero evítalo inmediatamente después de un tinte profesional (espera al menos 48 horas).</li>
          </ul>
        </WarningBox>
      </ContentSection>
    </>
  );
}

function ResiduosContent() {
  return (
    <>
      <ContentSection title="¿Por qué esto importa?" subtitle="Los 12 ingredientes que tapan tu canal folicular">
        <DarkParagraph>Cada vez que usas un shampoo, acondicionador o tratamiento capilar, una parte de sus ingredientes se queda pegada en las paredes del canal folicular. Con el tiempo, esa acumulación forma una capa invisible que impide que el aceite del ritual llegue a la raíz. Algunos ingredientes son peores que otros.</DarkParagraph>
      </ContentSection>

      <ContentSection title="Cómo leer la etiqueta">
        <DarkParagraph>Los ingredientes se listan en orden de concentración: los primeros son los que más cantidad tienen. Si alguno de los 12 ingredientes de esta guía aparece entre los primeros 5 de la lista, ese producto está dejando una capa significativa en tu cuero cabelludo.</DarkParagraph>
        <DarkParagraph>Busca la palabra "Ingredients" o "Ingredientes" en la parte de atrás del envase.</DarkParagraph>
      </ContentSection>

      <ContentSection title="GRUPO 1 — Siliconas" subtitle="Forman una capa plástica que da brillo instantáneo pero se acumula en el canal folicular">
        <DataTable
          headers={['#', 'Nombre', 'Lo que hace']}
          rows={[
            ['1', 'Dimethicone', 'Silicona pesada. Brillo falso inmediato.'],
            ['2', 'Cyclomethicone', 'Se evapora parcialmente pero deja residuo.'],
            ['3', 'Amodimethicone', 'Se adhiere al cabello dañado. Se acumula en las zonas más vulnerables.'],
            ['4', 'Dimethiconol', 'Variante de dimethicone. Mismo efecto.'],
          ]}
        />
        <WarningBox>
          <strong>Regla fácil:</strong> Si termina en -cone, -conol o -siloxane, es una silicona.
        </WarningBox>
      </ContentSection>

      <ContentSection title="GRUPO 2 — Ceras y aceites minerales" subtitle="Derivados del petróleo que sellan el canal con una capa grasa">
        <DataTable
          headers={['#', 'Nombre', 'Lo que hace']}
          rows={[
            ['5', 'Petrolatum', 'Vaselina. Sella completamente el canal.'],
            ['6', 'Mineral Oil', 'Aceite mineral derivado del petróleo.'],
            ['7', 'Cera Alba (Beeswax)', 'Natural pero se acumula igual que las sintéticas.'],
            ['8', 'Cetearyl Alcohol', 'Alcohol graso que deja capa (no reseca).'],
          ]}
        />
      </ContentSection>

      <ContentSection title="GRUPO 3 — Agentes filmógenos y espesantes" subtitle="Crean una película sobre el cuero cabelludo que atrapa la suciedad">
        <DataTable
          headers={['#', 'Nombre', 'Lo que hace']}
          rows={[
            ['9', 'Polyquaternium-7', 'Polímero que forma película. Se acumula con cada lavado.'],
            ['10', 'PVP', 'Ingrediente de sprays. Capa plástica que se endurece.'],
            ['11', 'Hydroxyethylcellulose', 'Espesante que deja capa gelatinosa.'],
            ['12', 'PEG-150 Distearate', 'Espesante difícil de remover con agua sola.'],
          ]}
        />
      </ContentSection>

      <ContentSection title="¿Qué hago ahora?">
        <GoldBulletList items={[
          'Toma tu shampoo, tu acondicionador y cualquier otro producto que uses en el cabello.',
          'Busca la lista de ingredientes en la parte de atrás.',
          'Compara con esta guía.',
          'Si encuentras 3 o más de estos ingredientes → tu canal tiene acumulación casi segura. Haz el Test del Canal para confirmarlo.',
        ]} />
        <DarkParagraph>No necesitas tirar todos tus productos hoy. Solo sé consciente de lo que te pones. Cuando se acaben, elige opciones libres de siliconas y derivados del petróleo.</DarkParagraph>
      </ContentSection>

      <ContentSection title="Productos que SÍ puedes usar">
        <GoldBulletList items={[
          '"Libre de siliconas" / "Silicone-free"',
          '"Sin parabenos ni siliconas"',
          'Aceites vegetales reales (aceite de coco, aceite de argán, aceite de jojoba) — no tapan el canal porque la piel los absorbe naturalmente',
          'Shampoos con base de sulfatos suaves (Sodium Cocoyl Isethionate, Cocamidopropyl Betaine)',
        ]} />
      </ContentSection>
    </>
  );
}

function TrucoCoreanoContent() {
  return (
    <>
      <ContentSection title="El problema que nadie te dijo">
        <DarkParagraph>Desde que empezaste a lavarte el cabello, te enseñaron el mismo orden: primero shampoo, después acondicionador. Parece lógico. Pero ese orden tiene un problema invisible que afecta directamente tu canal folicular.</DarkParagraph>
        <DarkParagraph>El acondicionador está diseñado para quedarse. Para dejar una capa suave sobre el cabello. Y eso es exactamente lo que hace — también en tu cuero cabelludo. Cada vez que aplicas acondicionador después del shampoo, una parte de esos residuos (siliconas, ceras, agentes filmógenos) se queda en la superficie del cuero cabelludo. El shampoo ya pasó. No hay nada que lo retire.</DarkParagraph>
        <DarkParagraph>Semana tras semana, esa capa se acumula. Es uno de los principales contribuyentes a la obstrucción del canal folicular.</DarkParagraph>
      </ContentSection>

      <ContentSection title="El truco: Aclarado Invertido" subtitle="Invierte el orden. Acondicionador primero, shampoo después.">
        <DarkParagraph>Las mujeres coreanas — conocidas mundialmente por tener el cabello más sano, grueso y brillante del mundo — hacen exactamente lo contrario. Y es ridículamente simple.</DarkParagraph>
      </ContentSection>

      <ContentSection title="El paso a paso">
        <GoldBulletList items={[
          'Moja tu cabello normalmente.',
          'Aplica el acondicionador PRIMERO — solo en el largo y las puntas, nunca en el cuero cabelludo. Déjalo actuar 2-3 minutos.',
          'Enjuaga bien.',
          'Ahora aplica el shampoo. Masajea con la punta de los dedos en el cuero cabelludo. El shampoo ahora limpia TODO — incluyendo cualquier residuo de acondicionador que haya subido al cuero cabelludo.',
          'Enjuaga bien. Tu cuero cabelludo queda completamente limpio y tu largo queda suave por el acondicionador que ya absorbió.',
          'No apliques más acondicionador después del shampoo. El largo ya recibió lo que necesitaba en el paso 2.',
        ]} />
      </ContentSection>

      <ContentSection title="¿Por qué funciona?">
        <DataTable
          headers={['Lavado normal', 'Aclarado Invertido']}
          rows={[
            ['Shampoo limpia → Acondicionador deja capa → nada retira esa capa', 'Acondicionador nutre el largo → Shampoo limpia TODO → cuero cabelludo impecable'],
            ['Residuos se acumulan semana a semana', 'Canal se mantiene limpio entre exfoliaciones'],
            ['El aceite del ritual tiene que atravesar capas de residuos', 'El aceite del ritual llega directo a la raíz'],
          ]}
        />
      </ContentSection>

      <ContentSection title="Cuándo usarlo">
        <GoldBulletList items={[
          'En todos tus lavados regulares (los días que NO haces el ritual). Es tu nuevo hábito de ducha.',
          'Las noches de ritual: No uses acondicionador. Solo retira el aceite con el shampoo de la Bachan por la mañana y aplica el Tónico Sellador.',
          'Las noches de exfoliación + ritual: Exfolia → enjuaga → aplica el aceite → duerme. Por la mañana: shampoo de la Bachan + Tónico Sellador.',
        ]} />
      </ContentSection>

      <ContentSection title="El resultado">
        <DarkParagraph>El Esfoliante de la Bachan destapa el canal una vez por semana. El Aclarado Invertido impide que se vuelva a tapar entre una exfoliación y otra. Juntos, mantienen el camino del aceite libre las 24 horas, los 7 días de la semana.</DarkParagraph>
        <DarkParagraph>Es por eso que las mujeres coreanas no necesitan exfoliantes de cuarenta dólares. El secreto nunca estuvo en un producto caro. Estaba en el orden.</DarkParagraph>
      </ContentSection>
    </>
  );
}

function ContentReader({ card }: { card: typeof PROTOCOLO_CARDS[number] }) {
  const navigate = useNavigate();

  const subtitles: Record<string, string> = {
    'pa-test': 'Descubre en 10 segundos si tu canal folicular está obstruido — y mide tu progreso semana a semana.',
    'pa-esfoliante': 'La receta original del consultorio de la Doctora Mariana, con ingredientes de cocina.',
    'pa-tonico': 'El enjuague final que sella el canal y mantiene tu cuero cabelludo limpio por más tiempo.',
    'pa-residuos': 'Los 12 ingredientes que tapan tu canal folicular — y cómo identificarlos en la etiqueta de tu shampoo.',
    'pa-coreano': 'El secreto de lavado que las mujeres coreanas usan para mantener su cabello lleno y su cuero cabelludo impecable.',
  };

  const renderContent = () => {
    switch (card.id) {
      case 'pa-test': return <TestDelCanalContent />;
      case 'pa-esfoliante': return <EsfolianteContent />;
      case 'pa-tonico': return <TonicoContent />;
      case 'pa-residuos': return <ResiduosContent />;
      case 'pa-coreano': return <TrucoCoreanoContent />;
      default: return null;
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-primary)]">
      <header
        className="fixed top-0 left-0 right-0 z-30 border-b border-[var(--border)]/50 backdrop-blur-[12px]"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-primary) 90%, transparent)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <div className="mx-auto flex h-[52px] max-w-4xl items-center justify-between px-3">
          <button
            type="button"
            onClick={() => navigate('/home')}
            aria-label="Volver al inicio"
            className="ghost-button flex min-h-[44px] min-w-[44px] items-center justify-start text-[var(--text-primary)]"
          >
            <ChevronLeftIcon size={20} color="var(--text-primary)" />
          </button>
          <h1 className="max-w-[55vw] truncate text-center text-[14px] font-medium text-[var(--text-primary)]">
            {card.title}
          </h1>
          <div className="min-w-[44px]" />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pt-[68px] pb-[40px]">
        <div className="mb-6">
          <div className="inline-block rounded-[4px] bg-[#D4A843] px-2 py-[2px] text-[9px] font-bold uppercase tracking-[1px] text-white">
            AVANZADO
          </div>
          <h2 className="mt-3 text-[22px] font-bold text-[var(--text-primary)]">{card.title}</h2>
          {subtitles[card.id] && (
            <p className="mt-1 text-[14px] italic text-[var(--text-secondary)]">{subtitles[card.id]}</p>
          )}
          <div className="mt-3 h-[2px] w-[40px] bg-[#D4A843]" />
        </div>

        {renderContent()}
      </main>
    </div>
  );
}

export function ProtocoloReaderPage() {
  const { id } = useParams<{ id: string }>();

  const card = PROTOCOLO_CARDS.find((c) => c.id === id);

  if (!card) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--bg-primary)] px-6 text-center">
        <p className="text-lg font-medium text-[var(--text-primary)]">
          No encontramos este contenido.
        </p>
        <Link
          to="/home"
          className="mt-4 text-sm font-medium text-[var(--accent-gold)] underline"
        >
          Volver al inicio
        </Link>
      </div>
    );
  }

  if (card.type === 'pdf') {
    return <CalendarioPage />;
  }

  return <ContentReader card={card} />;
}
