// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1d4494ab9670.js');self.addEventListener('install',()=>self.skipWaiting());