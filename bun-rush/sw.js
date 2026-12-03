// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-253c64e26516.js');self.addEventListener('install',()=>self.skipWaiting());