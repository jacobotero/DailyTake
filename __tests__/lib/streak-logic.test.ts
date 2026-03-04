describe('Streak calculation logic', () => {
  function calculateStreak(
    currentStreak: number,
    longestStreak: number,
    lastTakeDate: string | null,
  ): { newStreak: number; newLongest: number } {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    let newStreak = 1;
    if (lastTakeDate === yesterday) {
      newStreak = currentStreak + 1;
    } else if (lastTakeDate === today) {
      // Already counted today
      return { newStreak: currentStreak, newLongest: longestStreak };
    }

    const newLongest = Math.max(newStreak, longestStreak);
    return { newStreak, newLongest };
  }

  it('should start a new streak if no previous take', () => {
    const result = calculateStreak(0, 0, null);
    expect(result.newStreak).toBe(1);
    expect(result.newLongest).toBe(1);
  });

  it('should continue streak if last take was yesterday', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const result = calculateStreak(3, 5, yesterday);
    expect(result.newStreak).toBe(4);
    expect(result.newLongest).toBe(5);
  });

  it('should update longest streak when current exceeds it', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const result = calculateStreak(5, 5, yesterday);
    expect(result.newStreak).toBe(6);
    expect(result.newLongest).toBe(6);
  });

  it('should reset streak if gap of 2+ days', () => {
    const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0];
    const result = calculateStreak(10, 10, twoDaysAgo);
    expect(result.newStreak).toBe(1);
    expect(result.newLongest).toBe(10);
  });

  it('should not change anything if already taken today', () => {
    const today = new Date().toISOString().split('T')[0];
    const result = calculateStreak(3, 5, today);
    expect(result.newStreak).toBe(3);
    expect(result.newLongest).toBe(5);
  });
});
