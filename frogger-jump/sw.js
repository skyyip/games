// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-191b4a6c766f.js');self.addEventListener('install',()=>self.skipWaiting());