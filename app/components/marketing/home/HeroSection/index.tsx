import Image from "next/image";
import Link from "next/link";
import ImageSection from "../HeroImageSection/ImageSection";

const HeroSection = () => {
    return (
        <div className="
                    flex 
                    justify-center 
                    mx-auto 
                    sm:py-10 
                    px-6 
                    lg:px-8 
                    bg-[url('/images/herosection/HeroBackground2.png')] 
                    bg-[length:100%_auto] 
                    bg-center 
                    bg-no-repeat
                    lg:pt-28
        ">
            <div className='my-16 flex flex-col flex-1 max-w-7xl items-center'>

                {/* COLUMN-1 */}

                <div className="mx-auto sm:mx-0 hidden" >
                    <div className='py-8 text-center lg:text-start'>
                        <div className='text-beamblue bg-lightblue text-sm md:text-lg font-bold px-6 py-1 rounded-3xl tracking-wider w-max'>DESIGN AGENCY</div>
                    </div>
                    <div className="py-5 text-center lg:text-start">
                        {/* <h1 className='text-6xl lg:text-80xl font-bold text-darkpurple'>
                            Dedicated to <br /> bring your <br /> ideas to life.
                        </h1> */}
                        <h1 className='font-sora text-5xl lg:text-65xl font-bold text-darkpurple dark:text-white flex-wrap'>
                            {/* Precision.<br />
                            Creativity.<br />
                            Built to last. */}
                            {/* Engineering the future.<br />
                            Designed to last. */}
                            Where creativity meets precision.
                        </h1>
                    </div>
                    <div className='font-inter text-xl mt-8 mb-14'>
                        <b>Parallel Beam</b> builds precision hardware, imaginative consumer products, and modern software — all driven by the same spirit of balance, creativity, and engineering excellence.
                    </div>
                    <div className='flex flex-row my-7 text-center lg:text-start items-center'>
                        <button className='text-sm md:text-xl font-semibold hover:shadow-xl bg-beamblue text-white py-3 px-6 md:py-5 md:px-14 rounded-full hover:bg-hoblue'>
                            <Link href="products">Shop Products</Link>
                        </button>
                        <Link href="#" className='text-sm md:text-xl font-medium text-lightblack ml-10 hover:text-black underline'>Request a Quote</Link>
                    </div>
                </div>

                {/* COLUMN-2 */}

                <div className='lg:-m-24 lg:block flex-1'>
                    <ImageSection />
                    {/* <Image src="/images/banner/banner.svg" alt="hero-image" width={800} height={642} /> */}
                </div>
            </div>
        </div>
    )
}

export default HeroSection;
