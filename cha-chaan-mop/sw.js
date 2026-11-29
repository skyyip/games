// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-93cb879a23a6.js');self.addEventListener('install',()=>self.skipWaiting());