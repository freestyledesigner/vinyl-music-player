import { VinylDisc } from './VinylDisc';
import { ToneArm } from './ToneArm';
import './Turntable.css';

export function Turntable() {
  return (
    <div className="turntable">
      <div className="turntable-surface">
        <div className="platter">
          <VinylDisc />
        </div>
        <ToneArm />
      </div>
    </div>
  );
}
