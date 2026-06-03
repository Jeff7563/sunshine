import type { CSSProperties } from 'react';
import {
  LuBold as Bold,
  LuItalic as Italic,
  LuUnderline as Underline,
} from 'react-icons/lu';

interface TextStyleCheckboxesProps {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  onBoldChange: (checked: boolean) => void;
  onItalicChange: (checked: boolean) => void;
  onUnderlineChange: (checked: boolean) => void;
  labelColor?: string;
  containerStyle?: CSSProperties;
}

const TextStyleCheckboxes = ({
  bold,
  italic,
  underline,
  onBoldChange,
  onItalicChange,
  onUnderlineChange,
  labelColor = '#526075',
  containerStyle,
}: TextStyleCheckboxesProps) => {
  const baseLabelStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 11,
    color: labelColor,
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', ...containerStyle }}>
      <label style={baseLabelStyle} title="Bold">
        <input
          type="checkbox"
          checked={bold ?? false}
          onChange={(event) => onBoldChange(event.target.checked)}
        />
        <Bold size={14} />
      </label>
      <label style={baseLabelStyle} title="Italic">
        <input
          type="checkbox"
          checked={italic ?? false}
          onChange={(event) => onItalicChange(event.target.checked)}
        />
        <Italic size={14} />
      </label>
      <label style={baseLabelStyle} title="Underline">
        <input
          type="checkbox"
          checked={underline ?? false}
          onChange={(event) => onUnderlineChange(event.target.checked)}
        />
        <Underline size={14} />
      </label>
    </div>
  );
};

export default TextStyleCheckboxes;
