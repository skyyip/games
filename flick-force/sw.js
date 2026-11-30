// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5f2ecd07a379.js');self.addEventListener('install',()=>self.skipWaiting());