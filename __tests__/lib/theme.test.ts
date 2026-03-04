import { Colors, Brand, Spacing, Radius, Typography } from '@/constants/theme';

describe('Theme constants', () => {
  describe('Brand colors', () => {
    it('should have orange as primary brand color', () => {
      expect(Brand.orange).toBe('#FF6B35');
    });

    it('should have all brand variants defined', () => {
      expect(Brand.orangeLight).toBeDefined();
      expect(Brand.orangeDark).toBeDefined();
      expect(Brand.orangeMuted).toBeDefined();
      expect(Brand.orangeGlow).toBeDefined();
    });
  });

  describe('Color schemes', () => {
    it('should have dark mode colors', () => {
      expect(Colors.dark.background).toBe('#0D0D0D');
      expect(Colors.dark.surface).toBe('#1A1A1A');
      expect(Colors.dark.card).toBe('#242424');
      expect(Colors.dark.text).toBe('#F5F5F5');
      expect(Colors.dark.tint).toBe(Brand.orange);
    });

    it('should have light mode colors', () => {
      expect(Colors.light.background).toBe('#F8F8F8');
      expect(Colors.light.text).toBe('#11181C');
      expect(Colors.light.tint).toBe(Brand.orange);
    });

    it('should have matching keys in both themes', () => {
      const darkKeys = Object.keys(Colors.dark).sort();
      const lightKeys = Object.keys(Colors.light).sort();
      expect(darkKeys).toEqual(lightKeys);
    });
  });

  describe('Spacing scale', () => {
    it('should have increasing spacing values', () => {
      expect(Spacing.xs).toBeLessThan(Spacing.sm);
      expect(Spacing.sm).toBeLessThan(Spacing.md);
      expect(Spacing.md).toBeLessThan(Spacing.lg);
      expect(Spacing.lg).toBeLessThan(Spacing.xl);
    });
  });

  describe('Radius scale', () => {
    it('should have full radius for pills', () => {
      expect(Radius.full).toBe(9999);
    });
  });

  describe('Typography', () => {
    it('should have largeTitle as largest font', () => {
      expect(Typography.largeTitle.fontSize).toBeGreaterThan(Typography.title.fontSize);
      expect(Typography.title.fontSize).toBeGreaterThan(Typography.body.fontSize);
    });

    it('should have caption as smallest font', () => {
      expect(Typography.captionSmall.fontSize).toBeLessThan(Typography.caption.fontSize);
      expect(Typography.caption.fontSize).toBeLessThan(Typography.body.fontSize);
    });
  });
});
