<svelte:options namespace="svg" />
<script lang="ts">
  interface Props {
    name: string
    transform: string
    stroke?: string
    strokeWidth?: number
  }

  let { name, transform, stroke = '#414141', strokeWidth = 5 }: Props = $props()
</script>

<g {transform} {stroke} stroke-width={strokeWidth} fill="none">
    {#if name === "Refutation through Evidence"}
        <path d="M11.0039 56.0943V5.73438H39.9609L51.2918 18.9539V56.0943H11.0039Z" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M27.3704 35.9502H19.8164V44.7632H27.3704V35.9502Z" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M18.5566 44.7632H43.7366" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M34.9251 29.6553H27.3711V44.7632H34.9251V29.6553Z" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M42.4778 23.3604H34.9238V44.7633H42.4778V23.3604Z" stroke-linecap="round" stroke-linejoin="round"/>
  
    {:else if name === "Refutation through Reasoning"}
        <path
            d="M26.7116 48.5403C38.532 48.5403 48.1145 38.9578 48.1145 27.1373C48.1145 15.3169 38.532 5.73438 26.7116 5.73438C14.8911 5.73438 5.30859 15.3169 5.30859 27.1373C5.30859 38.9578 14.8911 48.5403 26.7116 48.5403Z"
            stroke-linejoin="round"/>
        <path
            d="M33.8338 18.7561C32.0111 16.9335 29.4931 15.8062 26.7117 15.8062C23.9305 15.8062 21.4125 16.9335 19.5898 18.7561"
            stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M42.0996 42.5244L52.7826 53.2074" stroke-linecap="round"
            stroke-linejoin="round"/>
  
    {:else if name === "Refutation through Inadequacy"}
        <path
            d="M34.8066 18.3242H53.6916C55.0823 18.3242 56.2096 19.4515 56.2096 20.8422V38.4682C56.2096 39.8589 55.0823 40.9862 53.6916 40.9862H48.6556"
            stroke-linecap="round" stroke-linejoin="round"/>
        <path
            d="M14.6626 18.3242H8.3676C6.97695 18.3242 5.84961 19.4515 5.84961 20.8422V38.4682C5.84961 39.8589 6.97695 40.9862 8.3676 40.9862H27.2526"
            stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M18.4395 8.25244L43.6194 51.0584" stroke-linecap="round"
            stroke-linejoin="round"/>
        <path d="M41.1016 29.6553H46.1376" stroke-linecap="round"
            stroke-linejoin="round"/>
        <path d="M15.9219 29.6553H20.9579" stroke-linecap="round"
            stroke-linejoin="round"/>
  
    {:else if name === "Refutation through Agreement"}
        <path
            d="M30.76 51.0579L45.868 35.95L40.832 40.986L35.796 46.022L30.76 51.0579ZM30.76 51.0579L5.58008 25.878L20.6881 10.77L30.76 20.842"
            stroke-linecap="round" stroke-linejoin="round"/>
        <path
            d="M21.9473 29.655L40.8322 10.77L55.9402 25.878L45.8682 35.95L35.7962 25.878L28.2423 33.432L21.9473 29.655ZM21.9473 29.655L30.7603 20.842"
            stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M35.7965 46.0221L32.0195 42.2451" stroke-linecap="round"
            stroke-linejoin="round"/>
        <path d="M40.8336 40.986L37.0566 37.209" stroke-linecap="round"
            stroke-linejoin="round"/>
  
    {:else if name === "Refutation through Ignoring"}
        <path
            d="M12.8457 23.3601C8.28907 27.1371 5.4707 30.9141 5.4707 30.9141C5.4707 30.9141 16.7441 46.0221 30.6507 46.0221C32.3754 46.0221 34.0595 45.7897 35.6867 45.3827M25.6547 16.4357C27.2695 16.0348 28.9402 15.8062 30.6507 15.8062C44.5572 15.8062 55.8306 30.9141 55.8306 30.9141C55.8306 30.9141 53.0122 34.6911 48.4555 38.4681"
            stroke-linecap="round" stroke-linejoin="round"/>
        <path
            d="M26.012 26.6602C24.9845 27.7804 24.3574 29.274 24.3574 30.9139C24.3574 34.3905 27.1758 37.2089 30.6524 37.2089C32.368 37.2089 33.9234 36.5225 35.0589 35.4094"
            stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M53.3142 53.5764L7.99023 8.25244" stroke-linecap="round"
            stroke-linejoin="round"/>
  
    {/if}
</g>
