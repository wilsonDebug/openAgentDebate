## 1. Audio Control Panel Improvements
- [x] 1.1 Implement `useDraggable` hook or logic with Touch/Mouse support
- [x] 1.2 Apply draggable logic to Audio Control Panel div
- [x] 1.3 Add boundary detection (prevent dragging off-screen)
- [x] 1.4 Optimize performance (will-change, requestAnimationFrame)

## 2. TTS and Data Sync
- [ ] 2.1 Audit `socket.on('new_message')` and `speak` coordination
- [x] 2.2 Add connection status check in `speak` or `processQueue`
- [x] 2.3 Implement error handling and auto-retry for TTS
- [ ] 2.4 Verify UI synchronization (highlighting vs actual speech)