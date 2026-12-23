import type { DecorTheme } from '../../model/types'
import { Countdown } from './Countdown'
import { garland } from './garland'
import { hat } from './hat'
import { LogoHat } from './LogoHat'
import { snow } from './snow'
import { Tree } from './Tree'

export const winter: DecorTheme = {
    headwear: hat,
    LogoMark: LogoHat,
    HeroNote: Countdown,
    garland,
    fall: snow,
    Finale: Tree,
}
