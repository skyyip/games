// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-178cf2ecb361.js');self.addEventListener('install',()=>self.skipWaiting());