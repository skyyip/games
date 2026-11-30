// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1a9a78ee0852.js');self.addEventListener('install',()=>self.skipWaiting());