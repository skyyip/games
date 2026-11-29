// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3e143b0d83c9.js');self.addEventListener('install',()=>self.skipWaiting());