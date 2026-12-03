import {
  compatible,
  defineCheck,
  incompatible,
  missingSpecs,
} from '@/compatibility/verdict'

export const formFactor = defineCheck(
  ['motherboard', 'case'],
  ({ motherboard, case: pcCase }) => {
    if (!motherboard.formFactor || !pcCase.motherboardFormFactors) {
      return missingSpecs({
        'motherboard.formFactor': motherboard.formFactor,
        'case.motherboardFormFactors': pcCase.motherboardFormFactors,
      })
    }
    const values = { size: motherboard.formFactor }
    return pcCase.motherboardFormFactors.includes(motherboard.formFactor)
      ? compatible('boardFits', values)
      : incompatible('boardDoesNotFit', values)
  },
)

export const gpuClearance = defineCheck(
  ['gpu', 'case'],
  ({ gpu, case: pcCase }) => {
    if (!gpu.lengthMm || !pcCase.maxGpuLengthMm) {
      return missingSpecs({
        'gpu.lengthMm': gpu.lengthMm,
        'case.maxGpuLengthMm': pcCase.maxGpuLengthMm,
      })
    }
    const values = { length: gpu.lengthMm, max: pcCase.maxGpuLengthMm }
    return gpu.lengthMm <= pcCase.maxGpuLengthMm
      ? compatible('gpuFits', values)
      : incompatible('gpuTooLong', values)
  },
)

export const gpuThickness = defineCheck(
  ['gpu', 'case'],
  ({ gpu, case: pcCase }) => {
    if (!gpu.slots || !pcCase.maxGpuSlots) {
      return missingSpecs({
        'gpu.slots': gpu.slots,
        'case.maxGpuSlots': pcCase.maxGpuSlots,
      })
    }
    const values = { slots: gpu.slots, max: pcCase.maxGpuSlots }
    return gpu.slots <= pcCase.maxGpuSlots
      ? compatible('gpuThicknessFits', values)
      : incompatible('gpuTooThick', values)
  },
)

export const coolerClearance = defineCheck(
  ['cooler', 'case'],
  ({ cooler, case: pcCase }) => {
    if (!cooler.type) return missingSpecs({ 'cooler.type': undefined })

    // A liquid cooler is limited by its radiator, not by the pump's height.
    if (cooler.type === 'liquid') {
      if (!cooler.radiatorMm || !pcCase.radiatorSizesMm) {
        return missingSpecs({
          'cooler.radiatorMm': cooler.radiatorMm,
          'case.radiatorSizesMm': pcCase.radiatorSizesMm,
        })
      }
      const values = { radiator: cooler.radiatorMm }
      return pcCase.radiatorSizesMm.includes(cooler.radiatorMm)
        ? compatible('radiatorFits', values)
        : incompatible('radiatorUnsupported', values)
    }

    if (!cooler.heightMm || !pcCase.maxCoolerHeightMm) {
      return missingSpecs({
        'cooler.heightMm': cooler.heightMm,
        'case.maxCoolerHeightMm': pcCase.maxCoolerHeightMm,
      })
    }
    const values = { height: cooler.heightMm, max: pcCase.maxCoolerHeightMm }
    return cooler.heightMm <= pcCase.maxCoolerHeightMm
      ? compatible('coolerFits', values)
      : incompatible('coolerTooTall', values)
  },
)

export const psuFormFactor = defineCheck(
  ['psu', 'case'],
  ({ psu, case: pcCase }) => {
    if (!psu.formFactor || !pcCase.psuFormFactors) {
      return missingSpecs({
        'psu.formFactor': psu.formFactor,
        'case.psuFormFactors': pcCase.psuFormFactors,
      })
    }
    const values = { size: psu.formFactor }
    return pcCase.psuFormFactors.includes(psu.formFactor)
      ? compatible('psuFits', values)
      : incompatible('psuDoesNotFit', values)
  },
)
